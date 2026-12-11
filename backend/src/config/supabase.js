import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.SUPABASE_URL?.trim() || '';
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY?.trim() || '';
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() || '';
const supabaseRegion = process.env.SUPABASE_REGION?.trim() || 'eu-central-1';

export function isSupabaseConfigured() {
  return Boolean(
    supabaseUrl &&
      supabaseAnonKey &&
      !supabaseUrl.includes('your-project-ref') &&
      !supabaseAnonKey.includes('your-supabase-anon-key')
  );
}

export function getSupabaseRegion() {
  return supabaseRegion;
}

export const supabase = isSupabaseConfigured()
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    })
  : null;

export const supabaseAdmin =
  isSupabaseConfigured() &&
  supabaseServiceRoleKey &&
  !supabaseServiceRoleKey.includes('your-supabase-service-role-key')
    ? createClient(supabaseUrl, supabaseServiceRoleKey, {
        auth: {
          autoRefreshToken: false,
          persistSession: false,
        },
      })
    : null;

/**
 * Checks connectivity to the configured Supabase EU project without requiring
 * application tables to be migrated yet (tables are applied in Sprint 2 / WBS 3.2.1).
 */
export async function checkSupabaseConnection() {
  if (!isSupabaseConfigured()) {
    return {
      provider: 'supabase',
      region: supabaseRegion,
      connected: false,
      status: 'not_configured',
    };
  }

  const healthUrl = `${supabaseUrl.replace(/\/$/, '')}/auth/v1/health`;

  try {
    const response = await fetch(healthUrl, {
      method: 'GET',
      headers: {
        apikey: supabaseAnonKey,
      },
      signal: AbortSignal.timeout(5000),
    });

    if (!response.ok) {
      return {
        provider: 'supabase',
        region: supabaseRegion,
        connected: false,
        status: `unreachable_http_${response.status}`,
      };
    }

    return {
      provider: 'supabase',
      region: supabaseRegion,
      connected: true,
      status: 'connected',
    };
  } catch (error) {
    return {
      provider: 'supabase',
      region: supabaseRegion,
      connected: false,
      status: 'connection_error',
      error: error.message,
    };
  }
}
