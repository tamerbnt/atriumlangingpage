-- Atrium Profit Leak Score — Hardened Row-Level Security & Database Scoring Function
-- Keeps public reference tables read-only for clients; all anonymous quiz writes go
-- through the trusted server (service_role) so scores and leads cannot be tampered with.

-- ============================================================================
-- 1. Enable RLS on EVERY quiz table
-- ============================================================================
ALTER TABLE public.dimensions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.variant_groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activity_tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.question_translations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.options ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quiz_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assessments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.answers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.scores ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;

-- Restrict base grants (least privilege: private tables are never readable/writable by anon)
REVOKE ALL ON TABLE
  public.dimensions,
  public.categories,
  public.variant_groups,
  public.tags,
  public.activities,
  public.activity_tags,
  public.questions,
  public.question_translations,
  public.options,
  public.quiz_settings,
  public.assessments,
  public.answers,
  public.scores,
  public.leads,
  public.events
FROM PUBLIC, anon, authenticated;

GRANT SELECT ON TABLE
  public.dimensions,
  public.categories,
  public.variant_groups,
  public.tags,
  public.activities,
  public.activity_tags,
  public.questions,
  public.question_translations,
  public.options,
  public.quiz_settings
TO anon, authenticated;

GRANT ALL ON TABLE
  public.dimensions,
  public.categories,
  public.variant_groups,
  public.tags,
  public.activities,
  public.activity_tags,
  public.questions,
  public.question_translations,
  public.options,
  public.quiz_settings,
  public.assessments,
  public.answers,
  public.scores,
  public.leads,
  public.events
TO service_role;

-- Validated session-token helper (locked search_path, hex format check)
CREATE OR REPLACE FUNCTION public.current_session_token()
RETURNS TEXT
LANGUAGE sql
STABLE
SET search_path = ''
AS $$
  SELECT CASE
    WHEN token ~ '^[a-fA-F0-9]{16,64}$' THEN token
    ELSE NULL
  END
  FROM (
    SELECT NULLIF(
      pg_catalog.current_setting('request.headers', true)::jsonb ->> 'x-quiz-session',
      ''
    ) AS token
  ) s;
$$;

REVOKE ALL ON FUNCTION public.current_session_token() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.current_session_token() TO service_role;

-- Drop legacy policies safely if re-run
DROP POLICY IF EXISTS "Public read categories" ON public.categories;
DROP POLICY IF EXISTS "Public read variant_groups" ON public.variant_groups;
DROP POLICY IF EXISTS "Public read tags" ON public.tags;
DROP POLICY IF EXISTS "Public read activities" ON public.activities;
DROP POLICY IF EXISTS "Public read activity_tags" ON public.activity_tags;
DROP POLICY IF EXISTS "Public read dimensions" ON public.dimensions;
DROP POLICY IF EXISTS "Public read questions" ON public.questions;
DROP POLICY IF EXISTS "Public read approved translations" ON public.question_translations;
DROP POLICY IF EXISTS "Public read options" ON public.options;
DROP POLICY IF EXISTS "Public read quiz_settings" ON public.quiz_settings;
DROP POLICY IF EXISTS "Session read own assessment" ON public.assessments;
DROP POLICY IF EXISTS "Session insert own assessment" ON public.assessments;
DROP POLICY IF EXISTS "Session update own assessment" ON public.assessments;
DROP POLICY IF EXISTS "Session read/write own answers" ON public.answers;
DROP POLICY IF EXISTS "Session read own scores" ON public.scores;
DROP POLICY IF EXISTS "Session insert own lead" ON public.leads;
DROP POLICY IF EXISTS "Session insert own events" ON public.events;

-- Public read-only reference tables (only approved translations are readable publicly)
CREATE POLICY "Public read categories" ON public.categories FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Public read variant_groups" ON public.variant_groups FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Public read tags" ON public.tags FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Public read activities" ON public.activities FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Public read activity_tags" ON public.activity_tags FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Public read dimensions" ON public.dimensions FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Public read questions" ON public.questions FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Public read approved translations"
  ON public.question_translations FOR SELECT TO anon, authenticated
  USING (status = 'approved');
CREATE POLICY "Public read options" ON public.options FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Public read quiz_settings" ON public.quiz_settings FOR SELECT TO anon, authenticated USING (true);

-- Note: Authenticated self-read and admin policies for assessments, answers, scores,
-- leads, events, and web_* tables are applied in 004_web_integration_security_and_perf.sql
-- once user_id/account_id link columns are added.

-- ============================================================================
-- 2. Database Scoring Function (single source of truth, service_role only)
-- ============================================================================
CREATE OR REPLACE FUNCTION public.compute_assessment_scores(
  p_assessment_id UUID,
  p_stage TEXT DEFAULT 'partial'
)
RETURNS public.scores
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_assessment public.assessments%ROWTYPE;
  v_category public.categories%ROWTYPE;
  v_dim RECORD;
  v_dim_scores JSONB := '{}'::jsonb;
  v_overall_num NUMERIC := 0;
  v_overall_den NUMERIC := 0;
  v_overall NUMERIC := 0;
  v_band TEXT;
  v_bottleneck TEXT;
  v_bottleneck_loss NUMERIC := -1;
  v_bottleneck_rank INTEGER := 999;
  v_leaking_count INTEGER := 0;
  v_top_leaks JSONB := '[]'::jsonb;
  v_da_setting JSONB;
  v_da_estimate JSONB := NULL;
  v_low_rate NUMERIC := 0.03;
  v_high_rate NUMERIC := 0.10;
  v_band_val NUMERIC := 0;
  v_dims_below_40 INTEGER := 0;
  v_mkt NUMERIC := 100;
  v_data NUMERIC := 100;
  v_ex_mkt_sum NUMERIC := 0;
  v_ex_mkt_cnt INTEGER := 0;
  v_ops_people_rout_data_sum NUMERIC := 0;
  v_ops_people_rout_data_cnt INTEGER := 0;
  v_routing_priority INTEGER;
  v_routing_path TEXT;
  v_routing_msg TEXT;
  v_result public.scores%ROWTYPE;
  v_dim_score NUMERIC;
  v_practice_num NUMERIC;
  v_practice_den NUMERIC;
  v_result_num NUMERIC;
  v_result_den NUMERIC;
  v_all_num NUMERIC;
  v_all_den NUMERIC;
  v_ans_cnt INTEGER;
  v_dk_cnt INTEGER;
  v_mult NUMERIC;
  v_loss NUMERIC;
BEGIN
  IF p_stage NOT IN ('partial', 'full') THEN
    RAISE EXCEPTION 'Invalid stage: %', p_stage;
  END IF;

  SELECT * INTO v_assessment FROM public.assessments WHERE id = p_assessment_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Assessment % not found', p_assessment_id;
  END IF;

  SELECT * INTO v_category FROM public.categories WHERE id = v_assessment.category_id;

  -- Compute per-dimension scores across all 8 dimensions
  FOR v_dim IN SELECT * FROM public.dimensions ORDER BY sort_order LOOP
    SELECT
      COALESCE(SUM(CASE WHEN q.q_type = 'practice' THEN (a.points::numeric / 3.0 * 100.0) * q.weight ELSE 0 END), 0),
      COALESCE(SUM(CASE WHEN q.q_type = 'practice' THEN q.weight ELSE 0 END), 0),
      COALESCE(SUM(CASE WHEN q.q_type = 'result' THEN (a.points::numeric / 3.0 * 100.0) * q.weight ELSE 0 END), 0),
      COALESCE(SUM(CASE WHEN q.q_type = 'result' THEN q.weight ELSE 0 END), 0),
      COALESCE(SUM((a.points::numeric / 3.0 * 100.0) * q.weight), 0),
      COALESCE(SUM(q.weight), 0),
      COUNT(*),
      COALESCE(SUM(CASE WHEN a.is_dont_know THEN 1 ELSE 0 END), 0)
    INTO
      v_practice_num, v_practice_den,
      v_result_num, v_result_den,
      v_all_num, v_all_den,
      v_ans_cnt, v_dk_cnt
    FROM public.answers a
    JOIN public.questions q ON q.id = a.question_id
    WHERE a.assessment_id = p_assessment_id
      AND v_dim.code = ANY(q.dimensions);

    IF v_ans_cnt = 0 OR v_all_den = 0 THEN
      v_dim_score := 0;
    ELSIF v_practice_den > 0 AND v_result_den > 0 THEN
      v_dim_score := 0.7 * (v_practice_num / v_practice_den) + 0.3 * (v_result_num / v_result_den);
    ELSE
      v_dim_score := v_all_num / v_all_den;
    END IF;

    v_dim_score := ROUND(v_dim_score, 2);
    v_mult := COALESCE((v_category.sector_multipliers ->> v_dim.code)::numeric, 1.0);

    IF v_ans_cnt > 0 THEN
      v_overall_num := v_overall_num + (v_dim_score * v_mult);
      v_overall_den := v_overall_den + v_mult;
    END IF;

    IF v_dim_score < 40 THEN
      v_dims_below_40 := v_dims_below_40 + 1;
    END IF;
    IF v_dim_score < 75 THEN
      v_leaking_count := v_leaking_count + 1;
    END IF;

    IF v_dim.code = 'MKT' THEN
      v_mkt := v_dim_score;
    ELSE
      v_ex_mkt_sum := v_ex_mkt_sum + v_dim_score;
      v_ex_mkt_cnt := v_ex_mkt_cnt + 1;
    END IF;

    IF v_dim.code = 'DATA' THEN
      v_data := v_dim_score;
    END IF;

    IF v_dim.code IN ('OPS', 'PEOPLE', 'ROUT', 'DATA') THEN
      v_ops_people_rout_data_sum := v_ops_people_rout_data_sum + v_dim_score;
      v_ops_people_rout_data_cnt := v_ops_people_rout_data_cnt + 1;
    END IF;

    v_loss := (100.0 - v_dim_score) * v_mult;
    IF v_ans_cnt > 0 AND (
      v_loss > v_bottleneck_loss OR
      (v_loss = v_bottleneck_loss AND v_dim.tie_break_rank < v_bottleneck_rank)
    ) THEN
      v_bottleneck_loss := v_loss;
      v_bottleneck_rank := v_dim.tie_break_rank;
      v_bottleneck := v_dim.code;
    END IF;

    v_dim_scores := v_dim_scores || jsonb_build_object(
      v_dim.code,
      jsonb_build_object(
        'score', ROUND(v_dim_score),
        'raw_score', v_dim_score,
        'answered_count', v_ans_cnt,
        'dont_know_count', v_dk_cnt,
        'low_confidence', (v_ans_cnt < 2),
        'multiplier', v_mult
      )
    );
  END LOOP;

  IF v_overall_den > 0 THEN
    v_overall := ROUND(v_overall_num / v_overall_den);
  ELSE
    v_overall := 0;
  END IF;

  IF v_overall < 40 THEN
    v_band := 'leaking';
  ELSIF v_overall < 75 THEN
    v_band := 'patchy';
  ELSE
    v_band := 'tight';
  END IF;

  WITH ranked_leaks AS (
    SELECT
      q.id AS question_id,
      q.dimensions[1] AS primary_dim,
      q.weight,
      q.effort,
      a.points,
      a.is_dont_know,
      a.option_key,
      ROUND((100.0 - (a.points::numeric / 3.0 * 100.0)) * q.weight, 2) AS leak_score,
      ROW_NUMBER() OVER (
        PARTITION BY q.dimensions[1]
        ORDER BY (100.0 - (a.points::numeric / 3.0 * 100.0)) * q.weight DESC,
                 CASE WHEN q.effort = 'S' THEN 0 ELSE 1 END,
                 q.id
      ) AS dim_rank
    FROM public.answers a
    JOIN public.questions q ON q.id = a.question_id
    WHERE a.assessment_id = p_assessment_id
      AND a.points < 3
  ),
  picked_leaks AS (
    SELECT *
    FROM ranked_leaks
    WHERE dim_rank <= 2
    ORDER BY leak_score DESC,
             CASE WHEN effort = 'S' THEN 0 ELSE 1 END,
             weight DESC,
             question_id
    LIMIT 3
  )
  SELECT COALESCE(jsonb_agg(
    jsonb_build_object(
      'question_id', question_id,
      'dimension', primary_dim,
      'effort', effort,
      'weight', weight,
      'points', points,
      'is_dont_know', is_dont_know,
      'option_key', option_key,
      'leak_score', leak_score
    )
  ), '[]'::jsonb)
  INTO v_top_leaks
  FROM picked_leaks;

  SELECT value INTO v_da_setting FROM public.quiz_settings WHERE key = 'leak_estimate_DA';
  IF COALESCE((v_da_setting ->> 'show_da_estimate')::boolean, false) = true AND v_assessment.sales_band IS NOT NULL THEN
    v_low_rate := COALESCE((v_da_setting -> 'leak_rate_default' ->> 'low')::numeric, 0.03);
    v_high_rate := COALESCE((v_da_setting -> 'leak_rate_default' ->> 'high')::numeric, 0.10);
    v_band_val := CASE v_assessment.sales_band
      WHEN 'Under 500,000 DA' THEN 250000
      WHEN '500,000-2M DA' THEN 1250000
      WHEN '2M-10M DA' THEN 6000000
      WHEN '10M-50M DA' THEN 30000000
      WHEN 'Over 50M DA' THEN 75000000
      ELSE 0
    END;
    IF v_band_val > 0 THEN
      v_da_estimate := jsonb_build_object(
        'low_da', ROUND(v_band_val * v_low_rate * (1.0 - v_overall / 100.0)),
        'high_da', ROUND(v_band_val * v_high_rate * (1.0 - v_overall / 100.0))
      );
    END IF;
  END IF;

  IF v_overall < 40 OR v_dims_below_40 >= 3 THEN
    v_routing_priority := 1;
    v_routing_path := 'Diagnostic first, then full Restructure';
    v_routing_msg := 'Several parts of the business are leaking at once. A full diagnostic will rank them by dinars.';
  ELSIF v_mkt < 50 AND (v_ex_mkt_sum / GREATEST(1, v_ex_mkt_cnt)) >= 60 THEN
    v_routing_priority := 2;
    v_routing_path := 'Social Starter (with its mini-audit)';
    v_routing_msg := 'Your business is organised; customers are not finding you. Fix visibility first.';
  ELSIF (v_ops_people_rout_data_sum / GREATEST(1, v_ops_people_rout_data_cnt)) < 55 THEN
    v_routing_priority := 3;
    v_routing_path := 'Diagnostic, then Restructure';
    v_routing_msg := 'The main gap is how the work is organised, not marketing.';
  ELSIF v_overall >= 75 AND v_data < 70 THEN
    v_routing_priority := 4;
    v_routing_path := 'Atrium app setup and Monthly Support';
    v_routing_msg := 'You are well organised. The next gain is seeing your numbers daily.';
  ELSE
    v_routing_priority := 5;
    v_routing_path := 'Diagnostic';
    v_routing_msg := 'A diagnostic will show exactly where to start.';
  END IF;

  INSERT INTO public.scores (
    assessment_id, stage, overall_score, band, dimension_scores,
    bottleneck_dimension, leaking_dimensions_count, top_leaks, da_estimate,
    routing_priority, routing_path, routing_message_en, computed_at
  )
  VALUES (
    p_assessment_id, p_stage, v_overall, v_band, v_dim_scores,
    COALESCE(v_bottleneck, 'CUST'), v_leaking_count, v_top_leaks, v_da_estimate,
    v_routing_priority, v_routing_path, v_routing_msg, now()
  )
  ON CONFLICT (assessment_id, stage)
  DO UPDATE SET
    overall_score = EXCLUDED.overall_score,
    band = EXCLUDED.band,
    dimension_scores = EXCLUDED.dimension_scores,
    bottleneck_dimension = EXCLUDED.bottleneck_dimension,
    leaking_dimensions_count = EXCLUDED.leaking_dimensions_count,
    top_leaks = EXCLUDED.top_leaks,
    da_estimate = EXCLUDED.da_estimate,
    routing_priority = EXCLUDED.routing_priority,
    routing_path = EXCLUDED.routing_path,
    routing_message_en = EXCLUDED.routing_message_en,
    computed_at = now()
  RETURNING * INTO v_result;

  RETURN v_result;
END;
$$;

REVOKE ALL ON FUNCTION public.compute_assessment_scores(UUID, TEXT) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.compute_assessment_scores(UUID, TEXT) TO service_role;
