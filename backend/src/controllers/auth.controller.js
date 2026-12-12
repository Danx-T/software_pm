import {
  supabase,
  supabaseAdmin,
  isSupabaseConfigured,
  getSupabaseRegion,
} from '../config/supabase.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function getKvkkNotice(_req, res) {
  res.json({
    version: '1.0',
    law: 'KVKK (Turkish Personal Data Protection Law No. 6698)',
    hostingRegion: `Supabase Cloud — EU (${getSupabaseRegion()})`,
    collectedPersonalData: ['Full Name', 'Email Address'],
    excludedPersonalData: ['National ID (TCKN)', 'Phone Number', 'Address', 'Student ID'],
    rights: [
      'Only minimum necessary personal data is collected for club membership, event registration, and survey participation.',
      'Surveys clearly display whether responses are anonymous or linked to your account.',
      'You can permanently delete your account and personal data at any time from Account Settings.',
    ],
  });
}

export async function signup(req, res, next) {
  try {
    if (!isSupabaseConfigured() || !supabase || !supabaseAdmin) {
      return res.status(503).json({ error: 'Authentication service is not configured' });
    }

    const fullName = typeof req.body?.full_name === 'string' ? req.body.full_name.trim() : '';
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const kvkkConsent = req.body?.kvkk_consent === true;

    if (fullName.length < 2) {
      return res.status(400).json({ error: 'Full name must be at least 2 characters' });
    }

    if (!EMAIL_REGEX.test(email)) {
      return res.status(400).json({ error: 'Please provide a valid email address' });
    }

    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters' });
    }

    if (!kvkkConsent) {
      return res.status(400).json({
        error: 'Explicit KVKK consent is required before creating an account',
      });
    }

    // Create account in Supabase Auth (email_confirm: true since SMTP notifications are out of scope §4.5)
    const { data: createdAuth, error: createError } = await supabaseAdmin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { full_name: fullName },
    });

    if (createError || !createdAuth?.user) {
      const msg = createError?.message || 'Unable to create account';
      const status = msg.toLowerCase().includes('already') ? 409 : 400;
      return res.status(status).json({ error: msg });
    }

    const userId = createdAuth.user.id;
    const consentTimestamp = new Date().toISOString();

    // Insert minimal profile into public.users (role is always 'student' on public signup)
    const { data: profile, error: profileError } = await supabaseAdmin
      .from('users')
      .insert({
        id: userId,
        full_name: fullName,
        email,
        role: 'student',
        kvkk_consent: true,
        kvkk_consent_at: consentTimestamp,
      })
      .select('id, full_name, email, role, board_club_id, kvkk_consent, kvkk_consent_at, created_at')
      .single();

    if (profileError) {
      // Rollback auth.users record if profile insertion fails
      await supabaseAdmin.auth.admin.deleteUser(userId).catch(() => {});
      return res.status(500).json({ error: 'Failed to save user profile' });
    }

    // Create initial session
    const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (signInError || !signInData?.session) {
      return res.status(201).json({
        message: 'Account created successfully. Please log in.',
        user: profile,
      });
    }

    return res.status(201).json({
      user: profile,
      session: {
        access_token: signInData.session.access_token,
        refresh_token: signInData.session.refresh_token,
        expires_at: signInData.session.expires_at,
      },
    });
  } catch (err) {
    return next(err);
  }
}

export async function login(req, res, next) {
  try {
    if (!isSupabaseConfigured() || !supabase || !supabaseAdmin) {
      return res.status(503).json({ error: 'Authentication service is not configured' });
    }

    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!EMAIL_REGEX.test(email) || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (authError || !authData?.user || !authData?.session) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const { data: profile, error: profileError } = await supabaseAdmin
      .from('users')
      .select('id, full_name, email, role, board_club_id, kvkk_consent, kvkk_consent_at, created_at')
      .eq('id', authData.user.id)
      .single();

    if (profileError || !profile) {
      return res.status(401).json({ error: 'User profile not found' });
    }

    return res.json({
      user: profile,
      session: {
        access_token: authData.session.access_token,
        refresh_token: authData.session.refresh_token,
        expires_at: authData.session.expires_at,
      },
    });
  } catch (err) {
    return next(err);
  }
}

export function logout(_req, res) {
  res.json({ message: 'Logged out successfully' });
}

export async function deleteAccount(req, res, next) {
  try {
    if (!isSupabaseConfigured() || !supabaseAdmin) {
      return res.status(503).json({ error: 'Authentication service is not configured' });
    }

    const confirmation = typeof req.body?.confirm === 'string' ? req.body.confirm.trim() : '';
    if (confirmation !== 'DELETE') {
      return res.status(400).json({
        error: 'Confirmation required: send { "confirm": "DELETE" } to permanently erase your account',
      });
    }

    const userId = req.user.id;

    // 1. Erase personal data across all application tables via KVKK RPC function
    const { error: rpcError } = await supabaseAdmin.rpc('erase_user_personal_data', {
      target_user_id: userId,
    });

    if (rpcError) {
      return res.status(500).json({
        error: 'Failed to erase personal data records',
        details: rpcError.message,
      });
    }

    // 2. Permanently remove user from Supabase Auth
    const { error: authDeleteError } = await supabaseAdmin.auth.admin.deleteUser(userId);
    if (authDeleteError) {
      return res.status(500).json({
        error: 'Personal records erased, but auth identity deletion failed',
        details: authDeleteError.message,
      });
    }

    return res.json({
      deleted: true,
      message: 'Your account and personal data have been permanently deleted in accordance with KVKK.',
    });
  } catch (err) {
    return next(err);
  }
}
