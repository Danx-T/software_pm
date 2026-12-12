import 'dotenv/config';
import { supabase, supabaseAdmin, isSupabaseConfigured, getSupabaseRegion } from '../config/supabase.js';

const REQUIRED_TABLES = [
  'users',
  'clubs',
  'memberships',
  'surveys',
  'survey_responses',
  'events',
  'event_registrations',
];

async function verifySchema() {
  if (!isSupabaseConfigured() || !supabaseAdmin) {
    console.error('Supabase credentials (including SUPABASE_SERVICE_ROLE_KEY) are missing in backend/.env');
    process.exit(1);
  }

  console.log(`Verifying 7 ClubHub tables on Supabase (${getSupabaseRegion()})...`);
  let allPassed = true;

  for (const table of REQUIRED_TABLES) {
    const { count, error } = await supabaseAdmin
      .from(table)
      .select('*', { count: 'exact', head: true });

    if (error) {
      console.error(`  [FAIL] public.${table} -> ${error.message}`);
      allPassed = false;
    } else {
      console.log(`  [OK]   public.${table} (rows: ${count ?? 0})`);
    }
  }

  // Verify RLS prevents unauthenticated anon read on protected PII table (public.users)
  const { data: anonUsers, error: anonErr } = await supabase
    .from('users')
    .select('id, email')
    .limit(1);

  if (anonErr) {
    console.log(`  [OK]   RLS check on public.users (anon blocked: ${anonErr.message})`);
  } else if ((anonUsers || []).length === 0) {
    console.log('  [OK]   RLS check on public.users (anon returned 0 rows)');
  } else {
    console.error('  [FAIL] RLS check failed: anon client could read public.users!');
    allPassed = false;
  }

  if (!allPassed) {
    process.exit(1);
  }

  console.log('\nAll 7 tables and RLS checks verified successfully.');
}

verifySchema();
