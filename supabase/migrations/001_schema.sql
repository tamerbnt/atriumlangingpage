-- Atrium Profit Leak Score — Core Relational Schema (Supabase / PostgreSQL)
-- Safe for anonymous quiz sessions via session_token; zero patient/customer PII beyond lead contact.

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. Dimensions (8 core pillars with upstream-first tie-break rank)
CREATE TABLE IF NOT EXISTS public.dimensions (
  code TEXT PRIMARY KEY,
  sort_order INTEGER NOT NULL,
  tie_break_rank INTEGER NOT NULL,
  name_en TEXT NOT NULL,
  name_fr TEXT NOT NULL,
  name_ar TEXT NOT NULL,
  name_fr_status TEXT NOT NULL DEFAULT 'needs_review' CHECK (name_fr_status IN ('approved', 'needs_review')),
  name_ar_status TEXT NOT NULL DEFAULT 'needs_review' CHECK (name_ar_status IN ('approved', 'needs_review')),
  transition_en TEXT NOT NULL,
  transition_fr TEXT NOT NULL,
  transition_ar TEXT NOT NULL,
  transition_fr_status TEXT NOT NULL DEFAULT 'needs_review' CHECK (transition_fr_status IN ('approved', 'needs_review')),
  transition_ar_status TEXT NOT NULL DEFAULT 'needs_review' CHECK (transition_ar_status IN ('approved', 'needs_review'))
);

-- 2. Categories (16 sectors from Atrium config & category matrix)
CREATE TABLE IF NOT EXISTS public.categories (
  id TEXT PRIMARY KEY,
  sort_order INTEGER NOT NULL,
  name_en TEXT NOT NULL,
  name_fr TEXT NOT NULL,
  name_ar TEXT NOT NULL,
  money_engine_en TEXT NOT NULL,
  leaks_to_probe_en TEXT NOT NULL,
  atrium_support_en TEXT NOT NULL,
  stage1_trio_default TEXT[] NOT NULL,
  sector_multipliers JSONB NOT NULL DEFAULT '{}'::jsonb,
  default_tags TEXT[] NOT NULL DEFAULT '{}'::text[]
);

-- 3. Variant Groups
CREATE TABLE IF NOT EXISTS public.variant_groups (
  id TEXT PRIMARY KEY,
  category_id TEXT NOT NULL REFERENCES public.categories(id) ON DELETE CASCADE,
  slug TEXT NOT NULL,
  name_en TEXT NOT NULL,
  UNIQUE (category_id, slug)
);

-- 4. Modifier Tags
CREATE TABLE IF NOT EXISTS public.tags (
  id TEXT PRIMARY KEY,
  label_en TEXT NOT NULL
);

-- 5. Activities (up to 240 activities across 16 categories)
CREATE TABLE IF NOT EXISTS public.activities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id TEXT NOT NULL REFERENCES public.categories(id) ON DELETE CASCADE,
  variant_group_id TEXT REFERENCES public.variant_groups(id) ON DELETE SET NULL,
  slug TEXT NOT NULL UNIQUE,
  name_en TEXT NOT NULL,
  name_fr TEXT NOT NULL,
  name_ar TEXT NOT NULL,
  is_placeholder BOOLEAN NOT NULL DEFAULT false,
  sort_order INTEGER NOT NULL DEFAULT 0
);

-- 6. Activity <-> Tag junction
CREATE TABLE IF NOT EXISTS public.activity_tags (
  activity_id UUID NOT NULL REFERENCES public.activities(id) ON DELETE CASCADE,
  tag_id TEXT NOT NULL REFERENCES public.tags(id) ON DELETE CASCADE,
  PRIMARY KEY (activity_id, tag_id)
);

-- 7. Questions (141 canonical questions from spec & CSV)
CREATE TABLE IF NOT EXISTS public.questions (
  id TEXT PRIMARY KEY,
  scope TEXT NOT NULL CHECK (scope IN ('universal', 'category', 'variant', 'modifier')),
  category_id TEXT REFERENCES public.categories(id) ON DELETE CASCADE,
  variant_group_id TEXT REFERENCES public.variant_groups(id) ON DELETE CASCADE,
  variant_slot TEXT CHECK (variant_slot IN ('cust', 'fin', 'ops')),
  default_stage INTEGER NOT NULL CHECK (default_stage IN (1, 2)),
  dimensions TEXT[] NOT NULL,
  weight INTEGER NOT NULL CHECK (weight BETWEEN 1 AND 5),
  q_type TEXT NOT NULL CHECK (q_type IN ('practice', 'result')),
  effort TEXT NOT NULL CHECK (effort IN ('S', 'M')),
  trigger_rule TEXT,
  has_solo_variant BOOLEAN NOT NULL DEFAULT false,
  sort_order INTEGER NOT NULL DEFAULT 0
);

-- 8. Question Translations (EN approved; FR & AR marked needs_review until human sign-off)
CREATE TABLE IF NOT EXISTS public.question_translations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  question_id TEXT NOT NULL REFERENCES public.questions(id) ON DELETE CASCADE,
  lang TEXT NOT NULL CHECK (lang IN ('en', 'fr', 'ar')),
  is_solo BOOLEAN NOT NULL DEFAULT false,
  prompt_text TEXT NOT NULL,
  leak_label TEXT NOT NULL,
  quick_win_text TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'needs_review' CHECK (status IN ('approved', 'needs_review')),
  reviewed_by TEXT,
  reviewed_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (question_id, lang, is_solo)
);

-- 9. Options (points always stored per option, independent of display shuffle order)
CREATE TABLE IF NOT EXISTS public.options (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  question_id TEXT NOT NULL REFERENCES public.questions(id) ON DELETE CASCADE,
  option_key TEXT NOT NULL CHECK (option_key IN ('A', 'B', 'C', 'D')),
  is_solo BOOLEAN NOT NULL DEFAULT false,
  points INTEGER NOT NULL CHECK (points BETWEEN 0 AND 3),
  text_en TEXT NOT NULL,
  text_fr TEXT NOT NULL,
  text_ar TEXT NOT NULL,
  fr_status TEXT NOT NULL DEFAULT 'needs_review' CHECK (fr_status IN ('approved', 'needs_review')),
  ar_status TEXT NOT NULL DEFAULT 'needs_review' CHECK (ar_status IN ('approved', 'needs_review')),
  UNIQUE (question_id, is_solo, option_key)
);

-- 10. Quiz Settings (feature flags + admin-editable offer placeholders)
CREATE TABLE IF NOT EXISTS public.quiz_settings (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 11. Assessments (anonymous session-scoped quiz state & resume token)
CREATE TABLE IF NOT EXISTS public.assessments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_token TEXT NOT NULL UNIQUE,
  requested_lang TEXT NOT NULL CHECK (requested_lang IN ('en', 'fr', 'ar')),
  served_lang TEXT NOT NULL CHECK (served_lang IN ('en', 'fr', 'ar')),
  fallback_notice_shown BOOLEAN NOT NULL DEFAULT false,
  fallback_choice TEXT CHECK (fallback_choice IN ('continue_fallback', 'switched_fr', 'switched_en')),
  status TEXT NOT NULL DEFAULT 'started' CHECK (
    status IN ('started', 'stage1_done', 'partial_viewed', 'stage2_started', 'completed')
  ),
  category_id TEXT REFERENCES public.categories(id),
  activity_id UUID REFERENCES public.activities(id),
  team_size TEXT CHECK (team_size IN ('solo', 'team', 'team6')),
  team_size_raw TEXT,
  sales_band TEXT,
  branches TEXT,
  main_pain TEXT,
  question_order_stage1 TEXT[] NOT NULL DEFAULT '{}'::text[],
  question_order_stage2 TEXT[] NOT NULL DEFAULT '{}'::text[],
  option_shuffles JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 12. Answers (per-question response + points + served language)
CREATE TABLE IF NOT EXISTS public.answers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  assessment_id UUID NOT NULL REFERENCES public.assessments(id) ON DELETE CASCADE,
  question_id TEXT NOT NULL REFERENCES public.questions(id) ON DELETE CASCADE,
  option_id UUID REFERENCES public.options(id) ON DELETE SET NULL,
  option_key TEXT CHECK (option_key IN ('A', 'B', 'C', 'D')),
  is_dont_know BOOLEAN NOT NULL DEFAULT false,
  points INTEGER NOT NULL CHECK (points BETWEEN 0 AND 3),
  served_lang TEXT NOT NULL CHECK (served_lang IN ('en', 'fr', 'ar')),
  time_spent_ms INTEGER NOT NULL DEFAULT 0,
  answered_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (assessment_id, question_id)
);

-- 13. Computed Scores (partial and full results computed server-side in PostgreSQL)
CREATE TABLE IF NOT EXISTS public.scores (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  assessment_id UUID NOT NULL REFERENCES public.assessments(id) ON DELETE CASCADE,
  stage TEXT NOT NULL CHECK (stage IN ('partial', 'full')),
  overall_score NUMERIC(5,2) NOT NULL,
  band TEXT NOT NULL CHECK (band IN ('leaking', 'patchy', 'tight')),
  dimension_scores JSONB NOT NULL,
  bottleneck_dimension TEXT NOT NULL REFERENCES public.dimensions(code),
  leaking_dimensions_count INTEGER NOT NULL,
  top_leaks JSONB NOT NULL,
  da_estimate JSONB,
  routing_priority INTEGER NOT NULL,
  routing_path TEXT NOT NULL,
  routing_message_en TEXT NOT NULL,
  computed_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (assessment_id, stage)
);

-- 14. Leads (business owner contact captured at Stage 1 gate; no customer/patient PII)
CREATE TABLE IF NOT EXISTS public.leads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  assessment_id UUID NOT NULL UNIQUE REFERENCES public.assessments(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT,
  whatsapp_resume_url TEXT NOT NULL,
  booking_clicked BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 15. Tracking Events (funnel, language served, timing & per-question drop-off)
CREATE TABLE IF NOT EXISTS public.events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  assessment_id UUID REFERENCES public.assessments(id) ON DELETE CASCADE,
  event_name TEXT NOT NULL CHECK (
    event_name IN (
      'quiz_started',
      'question_answered',
      'stage1_completed',
      'phone_captured',
      'partial_result_viewed',
      'deepen_clicked',
      'stage2_completed',
      'full_result_viewed',
      'pdf_downloaded',
      'whatsapp_shared',
      'diagnostic_booking_clicked'
    )
  ),
  question_id TEXT REFERENCES public.questions(id) ON DELETE SET NULL,
  requested_lang TEXT,
  served_lang TEXT,
  duration_ms INTEGER,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_activities_category ON public.activities(category_id);
CREATE INDEX IF NOT EXISTS idx_questions_scope ON public.questions(scope, category_id, variant_group_id);
CREATE INDEX IF NOT EXISTS idx_translations_status ON public.question_translations(status, lang);
CREATE INDEX IF NOT EXISTS idx_answers_assessment ON public.answers(assessment_id);
CREATE INDEX IF NOT EXISTS idx_events_name_created ON public.events(event_name, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_assessments_token ON public.assessments(session_token);
