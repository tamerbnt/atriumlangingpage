import { createClient, type SupabaseClient, type User } from '@supabase/supabase-js';
import type { AuthUser, Language, UserProfileSnapshot } from '../types';

const SUPABASE_URL = (import.meta.env.VITE_SUPABASE_URL || '').trim();
const SUPABASE_ANON_KEY = (import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim();

export const isSupabaseAuthConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

let browserClient: SupabaseClient | null = null;

export function getSupabaseBrowserClient(): SupabaseClient | null {
  if (!isSupabaseAuthConfigured) return null;
  if (!browserClient) {
    browserClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: {
        flowType: 'pkce',
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: true,
        storageKey: 'atrium_sb_auth',
      },
    });
  }
  return browserClient;
}

function normalizeLang(raw: unknown, fallback: Language = 'fr'): Language {
  if (raw === 'fr' || raw === 'ar' || raw === 'en') return raw;
  return fallback;
}

export function mapSupabaseUser(user: User, fallbackLang: Language = 'fr'): AuthUser {
  const meta = (user.user_metadata || {}) as Record<string, unknown>;
  const rawName =
    typeof meta.full_name === 'string' && meta.full_name.trim()
      ? meta.full_name.trim()
      : typeof meta.name === 'string' && meta.name.trim()
        ? meta.name.trim()
        : (user.email || '').split('@')[0] || 'Atrium';

  const provider =
    typeof user.app_metadata?.provider === 'string' ? user.app_metadata.provider : 'email';

  return {
    id: user.id,
    email: user.email || '',
    name: rawName.slice(0, 100),
    language: normalizeLang(meta.language, fallbackLang),
    createdAt: user.created_at || new Date().toISOString(),
    provider,
  };
}

function extractString(obj: Record<string, unknown> | null, keys: string[]): string | null {
  if (!obj) return null;
  for (const key of keys) {
    const val = obj[key];
    if (typeof val === 'string' && val.trim()) return val.trim();
  }
  return null;
}

function extractNumber(obj: Record<string, unknown> | null, keys: string[]): number | null {
  if (!obj) return null;
  for (const key of keys) {
    const val = obj[key];
    if (typeof val === 'number' && Number.isFinite(val)) return val;
    if (typeof val === 'string' && val.trim() !== '' && Number.isFinite(Number(val))) {
      return Number(val);
    }
  }
  return null;
}

function asRecord(val: unknown): Record<string, unknown> | null {
  return val && typeof val === 'object' && !Array.isArray(val)
    ? (val as Record<string, unknown>)
    : null;
}

export function parseProfileSnapshot(raw: unknown): UserProfileSnapshot | null {
  const root = asRecord(raw);
  if (!root) return null;

  const account = asRecord(root.account);
  const staff = asRecord(root.staff);
  const sub = asRecord(root.subscription);
  const subPlan = asRecord(sub?.plan);
  const usage = asRecord(root.usage);
  const prefs = asRecord(root.preferences);
  const onboarding = asRecord(root.onboarding);
  const assignment = asRecord(root.client_assignment);
  const diagnostics = asRecord(root.diagnostics);
  const latestScore = asRecord(diagnostics?.latest_score);

  const accountId =
    extractString(root, ['account_id']) ||
    extractString(account, ['id']) ||
    extractString(staff, ['account_id']);

  const hasWebApp = Boolean(account || staff || accountId);

  const planName =
    extractString(subPlan, ['name', 'code']) ||
    extractString(sub, ['plan_name', 'plan_code', 'name', 'code']) ||
    extractString(onboarding, ['plan_tier']);

  const planStatus = extractString(sub, ['status', 'effective_status']);
  const billingCycle =
    extractString(sub, ['billing_cycle']) || extractString(onboarding, ['billing_cycle']);
  const isLifetime = Boolean(sub?.is_lifetime);
  const periodEnd =
    extractString(sub, ['current_period_end', 'trial_ends_at', 'grace_ends_at']) || null;

  const rawLang = extractString(prefs, ['language']);

  return {
    accountId,
    displayName:
      extractString(account, ['full_name']) || extractString(staff, ['full_name']) || null,
    preferredLanguage: rawLang === 'fr' || rawLang === 'ar' || rawLang === 'en' ? rawLang : null,
    webApp: {
      active: hasWebApp,
      role: extractString(staff, ['role_key', 'role']) || (account ? 'owner' : null),
      businessName: extractString(onboarding, ['business_name']),
      businessesCount: extractNumber(usage, ['businesses', 'businesses_count', 'business_count']),
      branchesCount: extractNumber(usage, ['branches', 'branches_count', 'branch_count']),
      staffCount: extractNumber(usage, ['staff', 'staff_count']),
    },
    plan: {
      hasPlan: Boolean(planName || (planStatus && planStatus !== 'none')),
      name: planName,
      status: planStatus,
      billingCycle,
      isLifetime,
      periodEnd,
    },
    client: {
      assigned: Boolean(assignment && assignment.status && assignment.status !== 'archived'),
      status: extractString(assignment, ['status']),
      packageCode: extractString(assignment, ['package_code']),
      referenceCode: extractString(assignment, ['reference_code']),
      consultant: extractString(assignment, ['assigned_consultant']),
    },
    diagnostics: {
      assessmentsCount: extractNumber(diagnostics, ['assessments_count']) ?? 0,
      bookingsCount: extractNumber(diagnostics, ['bookings_count']) ?? 0,
      latestScore: latestScore
        ? {
            overallScore: extractNumber(latestScore, ['overall_score']) ?? 0,
            band: extractString(latestScore, ['band']) || 'patchy',
            stage: extractString(latestScore, ['stage']) || 'partial',
            bottleneckDimension: extractString(latestScore, ['bottleneck_dimension']),
            computedAt: extractString(latestScore, ['computed_at']),
          }
        : null,
    },
  };
}

/**
 * Loads the authenticated user's profile snapshot from Supabase in a single RPC call
 * (`public.get_my_web_profile`), with a graceful read-only fallback directly against
 * existing tables/RPCs if migration 004 hasn't been executed yet.
 */
export async function fetchUserProfileSnapshot(userId: string): Promise<UserProfileSnapshot | null> {
  const sb = getSupabaseBrowserClient();
  if (!sb) return null;

  try {
    const { data, error } = await sb.rpc('get_my_web_profile');
    if (!error && data) {
      return parseProfileSnapshot(data);
    }
  } catch {
    // Fall back to direct read-only queries against existing live tables
  }

  try {
    const [accountRes, staffRes, prefsRes, onboardingRes] = await Promise.all([
      sb
        .from('accounts')
        .select('id, full_name, email, is_active, created_at')
        .eq('id', userId)
        .is('deleted_at', null)
        .maybeSingle(),
      sb
        .from('staff')
        .select('id, account_id, full_name, role, role_key, is_active, status')
        .eq('auth_user_id', userId)
        .is('deleted_at', null)
        .order('is_active', { ascending: false })
        .limit(1)
        .maybeSingle(),
      sb.from('user_preferences').select('language').eq('user_id', userId).maybeSingle(),
      sb
        .from('onboarding_responses')
        .select('business_name, selected_category, plan_tier, billing_cycle')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle(),
    ]);

    const account = accountRes.data || null;
    const staff = staffRes.data || null;
    const accountId = account?.id || staff?.account_id || null;

    let subscription: unknown = null;
    let usage: unknown = null;
    if (accountId) {
      const [subRes, usageRes] = await Promise.all([
        sb.rpc('get_effective_subscription', {
          p_account_id: accountId,
          p_category: onboardingRes.data?.selected_category || null,
        }),
        sb.rpc('count_account_usage', { p_account_id: accountId }),
      ]);
      if (!subRes.error) subscription = subRes.data;
      if (!usageRes.error) usage = usageRes.data;
    }

    return parseProfileSnapshot({
      account_id: accountId,
      account,
      staff,
      subscription,
      usage,
      preferences: prefsRes.data || null,
      onboarding: onboardingRes.data || null,
      client_assignment: null,
      diagnostics: { assessments_count: 0, bookings_count: 0, latest_score: null },
    });
  } catch {
    return null;
  }
}
