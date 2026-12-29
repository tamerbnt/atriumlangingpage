import fs from 'fs';
import path from 'path';
import {
  QUIZ_ACTIVITIES,
  QUIZ_CATEGORIES,
  QUIZ_DEFAULT_SETTINGS,
  QUIZ_DIMENSIONS,
  QUIZ_QUESTIONS,
} from '../src/data/quizCatalog.ts';

function sqlStr(val: string | null | undefined): string {
  if (val === null || val === undefined) return 'NULL';
  return `'${String(val).replace(/'/g, "''")}'`;
}

function sqlArr(items: string[]): string {
  if (!items.length) return `'{}'::text[]`;
  return `ARRAY[${items.map((x) => sqlStr(x)).join(', ')}]::text[]`;
}

function sqlJson(obj: unknown): string {
  return `${sqlStr(JSON.stringify(obj))}::jsonb`;
}

const lines: string[] = [
  '-- Atrium Profit Leak Score — Seed Data (Generated from atrium_quiz_spec.json & CSV)',
  'BEGIN;',
  '',
  '-- 1. Dimensions',
];

for (const d of QUIZ_DIMENSIONS) {
  lines.push(
    `INSERT INTO public.dimensions (code, sort_order, tie_break_rank, name_en, name_fr, name_ar, name_fr_status, name_ar_status, transition_en, transition_fr, transition_ar, transition_fr_status, transition_ar_status) VALUES (${sqlStr(d.code)}, ${d.sortOrder}, ${d.tieBreakRank}, ${sqlStr(d.name.en)}, ${sqlStr(d.name.fr)}, ${sqlStr(d.name.ar)}, 'approved', 'needs_review', ${sqlStr(d.transition.en)}, ${sqlStr(d.transition.fr)}, ${sqlStr(d.transition.ar)}, 'approved', 'needs_review') ON CONFLICT (code) DO UPDATE SET name_en = EXCLUDED.name_en;`
  );
}

lines.push('', '-- 2. Tags');
const TAG_LABELS: Record<string, string> = {
  multi_site: 'Multiple branches (P4 >= 2)',
  shift_staff: 'Shift staff (team >= 6)',
  credit_sales: 'Credit sales',
  delivery: 'Customer deliveries',
  cash_heavy: 'Cash heavy',
  seasonal: 'Seasonal demand',
  regulated: 'Regulated / compliance',
};
for (const [id, label] of Object.entries(TAG_LABELS)) {
  lines.push(
    `INSERT INTO public.tags (id, label_en) VALUES (${sqlStr(id)}, ${sqlStr(label)}) ON CONFLICT (id) DO NOTHING;`
  );
}

lines.push('', '-- 3. Categories');
for (const c of QUIZ_CATEGORIES) {
  lines.push(
    `INSERT INTO public.categories (id, sort_order, name_en, name_fr, name_ar, money_engine_en, leaks_to_probe_en, atrium_support_en, stage1_trio_default, sector_multipliers, default_tags) VALUES (${sqlStr(c.id)}, ${c.sortOrder}, ${sqlStr(c.name.en)}, ${sqlStr(c.name.fr)}, ${sqlStr(c.name.ar)}, ${sqlStr(c.moneyEngine.en)}, ${sqlStr(c.leaksToProbe.en)}, ${sqlStr(c.atriumSupport.en)}, ${sqlArr(c.stage1TrioDefault)}, ${sqlJson(c.sectorMultipliers)}, ${sqlArr(c.defaultTags)}) ON CONFLICT (id) DO UPDATE SET money_engine_en = EXCLUDED.money_engine_en, leaks_to_probe_en = EXCLUDED.leaks_to_probe_en, atrium_support_en = EXCLUDED.atrium_support_en;`
  );
}

lines.push('', '-- 4. Variant Groups');
const VARIANT_GROUPS = [
  { id: 'medical_clinic.pharmacy_lab', categoryId: 'medical_clinic', slug: 'pharmacy_lab', nameEn: 'Pharmacy & Medical Lab' },
  { id: 'real_estate.rental_management', categoryId: 'real_estate', slug: 'rental_management', nameEn: 'Rental & Property Management' },
  { id: 'real_estate.valuation', categoryId: 'real_estate', slug: 'valuation', nameEn: 'Real Estate Valuation & Appraisal' },
  { id: 'logistics_delivery.freight_heavy', categoryId: 'logistics_delivery', slug: 'freight_heavy', nameEn: 'Heavy Freight & Forwarding' },
  { id: 'agriculture_farming.processing', categoryId: 'agriculture_farming', slug: 'processing', nameEn: 'Mills & Packing Stations' },
];
for (const vg of VARIANT_GROUPS) {
  lines.push(
    `INSERT INTO public.variant_groups (id, category_id, slug, name_en) VALUES (${sqlStr(vg.id)}, ${sqlStr(vg.categoryId)}, ${sqlStr(vg.slug)}, ${sqlStr(vg.nameEn)}) ON CONFLICT (id) DO NOTHING;`
  );
}

lines.push('', '-- 5. Activities & Activity Tags');
QUIZ_ACTIVITIES.forEach((act, idx) => {
  lines.push(
    `INSERT INTO public.activities (category_id, variant_group_id, slug, name_en, name_fr, name_ar, is_placeholder, sort_order) VALUES (${sqlStr(act.categoryId)}, ${sqlStr(act.variantGroupId)}, ${sqlStr(act.id)}, ${sqlStr(act.name.en)}, ${sqlStr(act.name.fr)}, ${sqlStr(act.name.ar)}, ${act.isPlaceholder ? 'true' : 'false'}, ${idx + 1}) ON CONFLICT (slug) DO UPDATE SET name_en = EXCLUDED.name_en, name_fr = EXCLUDED.name_fr, name_ar = EXCLUDED.name_ar, is_placeholder = EXCLUDED.is_placeholder;`
  );
  for (const tag of act.tags) {
    lines.push(
      `INSERT INTO public.activity_tags (activity_id, tag_id) SELECT id, ${sqlStr(tag)} FROM public.activities WHERE slug = ${sqlStr(act.id)} ON CONFLICT DO NOTHING;`
    );
  }
});

lines.push('', '-- 6. Questions, Translations (EN & FR approved, AR flagged needs_review), Options');
QUIZ_QUESTIONS.forEach((q, idx) => {
  lines.push(
    `INSERT INTO public.questions (id, scope, category_id, variant_group_id, variant_slot, default_stage, dimensions, weight, q_type, effort, trigger_rule, has_solo_variant, sort_order) VALUES (${sqlStr(q.id)}, ${sqlStr(q.scope)}, ${sqlStr(q.categoryId)}, ${sqlStr(q.variantGroupId)}, ${sqlStr(q.variantSlot)}, ${q.defaultStage}, ${sqlArr(q.dimensions)}, ${q.weight}, ${sqlStr(q.type)}, ${sqlStr(q.effort)}, ${sqlStr(q.triggerRule)}, ${q.solo ? 'true' : 'false'}, ${idx + 1}) ON CONFLICT (id) DO UPDATE SET default_stage = EXCLUDED.default_stage, dimensions = EXCLUDED.dimensions, weight = EXCLUDED.weight;`
  );

  for (const lang of ['en', 'fr', 'ar'] as const) {
    lines.push(
      `INSERT INTO public.question_translations (question_id, lang, is_solo, prompt_text, leak_label, quick_win_text, status) VALUES (${sqlStr(q.id)}, ${sqlStr(lang)}, false, ${sqlStr(q.prompt[lang])}, ${sqlStr(q.leak[lang])}, ${sqlStr(q.fix[lang])}, ${sqlStr(q.translationStatus[lang])}) ON CONFLICT (question_id, lang, is_solo) DO UPDATE SET prompt_text = EXCLUDED.prompt_text, leak_label = EXCLUDED.leak_label, quick_win_text = EXCLUDED.quick_win_text;`
    );
  }

  for (const opt of q.options) {
    lines.push(
      `INSERT INTO public.options (question_id, option_key, is_solo, points, text_en, text_fr, text_ar, fr_status, ar_status) VALUES (${sqlStr(q.id)}, ${sqlStr(opt.key)}, false, ${opt.points}, ${sqlStr(opt.text.en)}, ${sqlStr(opt.text.fr)}, ${sqlStr(opt.text.ar)}, ${sqlStr(opt.status.fr)}, ${sqlStr(opt.status.ar)}) ON CONFLICT (question_id, is_solo, option_key) DO UPDATE SET text_en = EXCLUDED.text_en, text_fr = EXCLUDED.text_fr, text_ar = EXCLUDED.text_ar;`
    );
  }

  if (q.solo) {
    for (const lang of ['en', 'fr', 'ar'] as const) {
      lines.push(
        `INSERT INTO public.question_translations (question_id, lang, is_solo, prompt_text, leak_label, quick_win_text, status) VALUES (${sqlStr(q.id)}, ${sqlStr(lang)}, true, ${sqlStr(q.solo.prompt[lang])}, ${sqlStr(q.solo.leak[lang])}, ${sqlStr(q.solo.fix[lang])}, ${sqlStr(q.solo.translationStatus[lang])}) ON CONFLICT (question_id, lang, is_solo) DO UPDATE SET prompt_text = EXCLUDED.prompt_text, leak_label = EXCLUDED.leak_label, quick_win_text = EXCLUDED.quick_win_text;`
      );
    }
    for (const opt of q.solo.options) {
      lines.push(
        `INSERT INTO public.options (question_id, option_key, is_solo, points, text_en, text_fr, text_ar, fr_status, ar_status) VALUES (${sqlStr(q.id)}, ${sqlStr(opt.key)}, true, ${opt.points}, ${sqlStr(opt.text.en)}, ${sqlStr(opt.text.fr)}, ${sqlStr(opt.text.ar)}, ${sqlStr(opt.status.fr)}, ${sqlStr(opt.status.ar)}) ON CONFLICT (question_id, is_solo, option_key) DO UPDATE SET text_en = EXCLUDED.text_en, text_fr = EXCLUDED.text_fr, text_ar = EXCLUDED.text_ar;`
      );
    }
  }
});

lines.push('', '-- 7. Quiz Settings');
lines.push(
  `INSERT INTO public.quiz_settings (key, value) VALUES ('leak_estimate_DA', ${sqlJson(QUIZ_DEFAULT_SETTINGS.leak_estimate_DA)}) ON CONFLICT (key) DO NOTHING;`
);
lines.push(
  `INSERT INTO public.quiz_settings (key, value) VALUES ('offer_block', ${sqlJson(QUIZ_DEFAULT_SETTINGS.offer_block)}) ON CONFLICT (key) DO NOTHING;`
);
lines.push('', 'COMMIT;');

const outPath = path.resolve(process.cwd(), 'supabase/migrations/003_seed.sql');
fs.writeFileSync(outPath, lines.join('\n'), 'utf8');
console.log(`Generated ${outPath} (${lines.length} lines, ${QUIZ_QUESTIONS.length} questions)`);
