/**
 * Idempotent Supabase data push script for Atrium Profit Leak Score & website diagnostics.
 *
 * Usage (requires SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in environment / .env):
 *   npx tsx scripts/push-quiz-data-to-supabase.ts
 *
 * Pushes:
 *  - Catalog tables (dimensions, tags, categories, variant_groups, activities, activity_tags,
 *    questions, question_translations, options, quiz_settings)
 *  - Any existing local runtime records from data/quiz_runtime.json
 *    (assessments, answers, scores, leads, events)
 *  - Any existing local bookings from data/bookings.jsonl
 *    (web_diagnostic_bookings)
 *
 * Completely non-destructive: uses idempotent upserts (ON CONFLICT) and never modifies
 * or deletes any management-app tables.
 */

import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import { createClient } from '@supabase/supabase-js';
import {
  QUIZ_ACTIVITIES,
  QUIZ_CATEGORIES,
  QUIZ_DEFAULT_SETTINGS,
  QUIZ_DIMENSIONS,
  QUIZ_QUESTIONS,
} from '../src/data/quizCatalog.ts';

const TAG_LABELS: Array<{ id: string; label_en: string }> = [
  { id: 'multi_site', label_en: 'Multiple branches (P4 >= 2)' },
  { id: 'shift_staff', label_en: 'Shift staff (team >= 6)' },
  { id: 'credit_sales', label_en: 'Credit sales' },
  { id: 'delivery', label_en: 'Customer deliveries' },
  { id: 'cash_heavy', label_en: 'Cash heavy' },
  { id: 'seasonal', label_en: 'Seasonal demand' },
  { id: 'regulated', label_en: 'Regulated / compliance' },
];

const VARIANT_GROUPS: Array<{ id: string; category_id: string; slug: string; name_en: string }> = [
  { id: 'medical_clinic.pharmacy_lab', category_id: 'medical_clinic', slug: 'pharmacy_lab', name_en: 'Pharmacy & Medical Lab' },
  { id: 'real_estate.rental_management', category_id: 'real_estate', slug: 'rental_management', name_en: 'Rental & Property Management' },
  { id: 'real_estate.valuation', category_id: 'real_estate', slug: 'valuation', name_en: 'Real Estate Valuation & Appraisal' },
  { id: 'logistics_delivery.freight_heavy', category_id: 'logistics_delivery', slug: 'freight_heavy', name_en: 'Heavy Freight & Forwarding' },
  { id: 'agriculture_farming.processing', category_id: 'agriculture_farming', slug: 'processing', name_en: 'Mills & Packing Stations' },
];

const SUPABASE_URL = (process.env.SUPABASE_URL || '').trim();
const SUPABASE_SERVICE_ROLE_KEY = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();

if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  console.error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in environment.');
  process.exit(1);
}

const sb = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const BATCH_SIZE = 100;

async function upsertBatched(
  table: string,
  rows: Array<Record<string, unknown>>,
  onConflict?: string
): Promise<number> {
  if (rows.length === 0) return 0;
  let total = 0;
  for (let i = 0; i < rows.length; i += BATCH_SIZE) {
    const chunk = rows.slice(i, i + BATCH_SIZE);
    const query = onConflict
      ? sb.from(table).upsert(chunk, { onConflict })
      : sb.from(table).upsert(chunk);
    const { error } = await query;
    if (error) {
      throw new Error(`Failed upserting ${table} (offset ${i}): ${error.message}`);
    }
    total += chunk.length;
  }
  console.log(`  ✓ ${table}: ${total} rows`);
  return total;
}

async function main() {
  console.log('Pushing Atrium quiz catalog and local diagnostics to Supabase...');

  // 1. Dimensions
  await upsertBatched(
    'dimensions',
    QUIZ_DIMENSIONS.map((d) => ({
      code: d.code,
      sort_order: d.sortOrder,
      tie_break_rank: d.tieBreakRank,
      name_en: d.name.en,
      name_fr: d.name.fr,
      name_ar: d.name.ar,
      name_fr_status: 'approved',
      name_ar_status: 'needs_review',
      transition_en: d.transition.en,
      transition_fr: d.transition.fr,
      transition_ar: d.transition.ar,
      transition_fr_status: 'approved',
      transition_ar_status: 'needs_review',
    })),
    'code'
  );

  // 2. Tags
  await upsertBatched('tags', TAG_LABELS, 'id');

  // 3. Categories
  await upsertBatched(
    'categories',
    QUIZ_CATEGORIES.map((c) => ({
      id: c.id,
      sort_order: c.sortOrder,
      name_en: c.name.en,
      name_fr: c.name.fr,
      name_ar: c.name.ar,
      money_engine_en: c.moneyEngine.en,
      leaks_to_probe_en: c.leaksToProbe.en,
      atrium_support_en: c.atriumSupport.en,
      stage1_trio_default: c.stage1TrioDefault,
      sector_multipliers: c.sectorMultipliers,
      default_tags: c.defaultTags,
    })),
    'id'
  );

  // 4. Variant Groups
  await upsertBatched('variant_groups', VARIANT_GROUPS, 'id');

  // 5. Activities (upsert by slug and retrieve generated UUID map)
  await upsertBatched(
    'activities',
    QUIZ_ACTIVITIES.map((a, idx) => ({
      category_id: a.categoryId,
      variant_group_id: a.variantGroupId,
      slug: a.id,
      name_en: a.name.en,
      name_fr: a.name.fr,
      name_ar: a.name.ar,
      is_placeholder: a.isPlaceholder,
      sort_order: idx + 1,
    })),
    'slug'
  );

  const { data: dbActivities, error: actErr } = await sb.from('activities').select('id, slug');
  if (actErr) throw new Error(`Failed reading activities: ${actErr.message}`);
  const activityUuidBySlug = new Map<string, string>();
  for (const row of dbActivities || []) {
    activityUuidBySlug.set(row.slug, row.id);
  }

  // 6. Activity Tags
  const activityTagRows: Array<{ activity_id: string; tag_id: string }> = [];
  for (const a of QUIZ_ACTIVITIES) {
    const actUuid = activityUuidBySlug.get(a.id);
    if (!actUuid) continue;
    for (const tagId of a.tags) {
      activityTagRows.push({ activity_id: actUuid, tag_id: tagId });
    }
  }
  await upsertBatched('activity_tags', activityTagRows, 'activity_id,tag_id');

  // 7. Questions
  await upsertBatched(
    'questions',
    QUIZ_QUESTIONS.map((q, idx) => ({
      id: q.id,
      scope: q.scope,
      category_id: q.categoryId,
      variant_group_id: q.variantGroupId,
      variant_slot: q.variantSlot,
      default_stage: q.defaultStage,
      dimensions: q.dimensions,
      weight: q.weight,
      q_type: q.type,
      effort: q.effort,
      trigger_rule: q.triggerRule,
      has_solo_variant: Boolean(q.solo),
      sort_order: idx + 1,
    })),
    'id'
  );

  // 8. Question Translations (standard + solo variants)
  const translationRows: Array<Record<string, unknown>> = [];
  for (const q of QUIZ_QUESTIONS) {
    for (const lang of ['en', 'fr', 'ar'] as const) {
      translationRows.push({
        question_id: q.id,
        lang,
        is_solo: false,
        prompt_text: q.prompt[lang],
        leak_label: q.leak[lang],
        quick_win_text: q.fix[lang],
        status: lang === 'en' ? 'approved' : q.translationStatus[lang],
      });
      if (q.solo) {
        translationRows.push({
          question_id: q.id,
          lang,
          is_solo: true,
          prompt_text: q.solo.prompt[lang],
          leak_label: q.solo.leak[lang],
          quick_win_text: q.solo.fix[lang],
          status: lang === 'en' ? 'approved' : q.solo.translationStatus[lang],
        });
      }
    }
  }
  await upsertBatched('question_translations', translationRows, 'question_id,lang,is_solo');

  // 9. Options (standard + solo variants)
  const optionRows: Array<Record<string, unknown>> = [];
  for (const q of QUIZ_QUESTIONS) {
    for (const opt of q.options) {
      optionRows.push({
        question_id: q.id,
        option_key: opt.key,
        is_solo: false,
        points: opt.points,
        text_en: opt.text.en,
        text_fr: opt.text.fr,
        text_ar: opt.text.ar,
        fr_status: opt.status.fr,
        ar_status: opt.status.ar,
      });
    }
    if (q.solo) {
      for (const opt of q.solo.options) {
        optionRows.push({
          question_id: q.id,
          option_key: opt.key,
          is_solo: true,
          points: opt.points,
          text_en: opt.text.en,
          text_fr: opt.text.fr,
          text_ar: opt.text.ar,
          fr_status: opt.status.fr,
          ar_status: opt.status.ar,
        });
      }
    }
  }
  await upsertBatched('options', optionRows, 'question_id,is_solo,option_key');

  // 10. Quiz Settings
  await upsertBatched(
    'quiz_settings',
    [
      { key: 'leak_estimate_DA', value: QUIZ_DEFAULT_SETTINGS.leak_estimate_DA },
      { key: 'offer_block', value: QUIZ_DEFAULT_SETTINGS.offer_block },
    ],
    'key'
  );

  // 11. Optional local runtime records (data/quiz_runtime.json)
  const runtimePath = path.resolve(process.cwd(), 'data', 'quiz_runtime.json');
  if (fs.existsSync(runtimePath)) {
    const raw = JSON.parse(fs.readFileSync(runtimePath, 'utf8')) as {
      assessments?: Record<string, Record<string, unknown>>;
      events?: Array<Record<string, unknown>>;
    };
    const assessments = Object.values(raw.assessments || {});
    if (assessments.length > 0) {
      await upsertBatched(
        'assessments',
        assessments.map((a) => ({
          id: a.id,
          session_token: a.sessionToken,
          requested_lang: a.requestedLang,
          served_lang: a.servedLang,
          fallback_notice_shown: Boolean(a.fallbackNoticeShown),
          fallback_choice: a.fallbackChoice ?? null,
          status: a.status,
          category_id: a.categoryId ?? null,
          activity_id:
            typeof a.activityId === 'string'
              ? activityUuidBySlug.get(a.activityId) ?? null
              : null,
          team_size: a.teamSize ?? null,
          team_size_raw: a.teamSizeRaw ?? null,
          sales_band: a.salesBand ?? null,
          branches: a.branches ?? null,
          main_pain: a.mainPain ?? null,
          question_order_stage1: a.questionOrderStage1 || [],
          question_order_stage2: a.questionOrderStage2 || [],
          option_shuffles: a.optionShuffles || {},
          created_at: a.createdAt,
          updated_at: a.updatedAt,
        })),
        'session_token'
      );

      const answerRows: Array<Record<string, unknown>> = [];
      const leadRows: Array<Record<string, unknown>> = [];
      const scoreIds: Array<{ id: string; stage: 'partial' | 'full' }> = [];

      for (const a of assessments) {
        const answers = (a.answers || {}) as Record<string, Record<string, unknown>>;
        for (const ans of Object.values(answers)) {
          answerRows.push({
            assessment_id: a.id,
            question_id: ans.questionId,
            option_key: ans.isDontKnow ? null : ans.optionKey ?? null,
            is_dont_know: Boolean(ans.isDontKnow),
            points: ans.points,
            served_lang: ans.servedLang,
            time_spent_ms: ans.timeSpentMs ?? 0,
            answered_at: ans.answeredAt,
          });
        }
        const lead = a.lead as Record<string, unknown> | null;
        if (lead && lead.name && lead.phone) {
          leadRows.push({
            assessment_id: a.id,
            name: lead.name,
            phone: lead.phone,
            email: lead.email ?? null,
            whatsapp_resume_url: lead.whatsappResumeUrl || '',
            booking_clicked: Boolean(lead.bookingClicked),
            created_at: lead.createdAt,
          });
        }
        if (a.partialScore) scoreIds.push({ id: String(a.id), stage: 'partial' });
        if (a.fullScore) scoreIds.push({ id: String(a.id), stage: 'full' });
      }

      await upsertBatched('answers', answerRows, 'assessment_id,question_id');
      await upsertBatched('leads', leadRows, 'assessment_id');

      for (const s of scoreIds) {
        const { error } = await sb.rpc('compute_assessment_scores', {
          p_assessment_id: s.id,
          p_stage: s.stage,
        });
        if (error) {
          console.warn(`  ! score recompute skipped for ${s.id} (${s.stage}): ${error.message}`);
        }
      }
      if (scoreIds.length > 0) {
        console.log(`  ✓ scores: ${scoreIds.length} recomputed via compute_assessment_scores`);
      }
    }

    const events = raw.events || [];
    if (events.length > 0) {
      await upsertBatched(
        'events',
        events.map((ev) => ({
          id: ev.id,
          assessment_id: ev.assessmentId ?? null,
          event_name: ev.eventName,
          question_id: ev.questionId ?? null,
          requested_lang: ev.requestedLang ?? null,
          served_lang: ev.servedLang ?? null,
          duration_ms: ev.durationMs ?? null,
          metadata: ev.metadata || {},
          created_at: ev.createdAt,
        })),
        'id'
      );
    }
  } else {
    console.log('  • No local data/quiz_runtime.json found (catalog pushed cleanly).');
  }

  // 12. Optional local bookings (data/bookings.jsonl)
  const bookingsPath = path.resolve(process.cwd(), 'data', 'bookings.jsonl');
  if (fs.existsSync(bookingsPath)) {
    const lines = fs
      .readFileSync(bookingsPath, 'utf8')
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
    const bookings = lines
      .map((line) => {
        try {
          const b = JSON.parse(line) as Record<string, unknown>;
          return {
            booking_ref: b.id,
            name: b.name,
            business: b.business,
            phone: b.phone,
            email: b.email ?? null,
            challenge: b.challenge,
            package_interest: b.packageInterest || 'diagnostic',
            language: b.language || 'fr',
            created_at: b.createdAt,
          };
        } catch {
          return null;
        }
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);
    await upsertBatched('web_diagnostic_bookings', bookings, 'booking_ref');
  } else {
    console.log('  • No local data/bookings.jsonl found.');
  }

  console.log('Done.');
}

main().catch((err) => {
  console.error('Push failed:', err instanceof Error ? err.message : err);
  process.exit(1);
});
