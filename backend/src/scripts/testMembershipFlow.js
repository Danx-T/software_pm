import 'dotenv/config';
import assert from 'node:assert/strict';
import app from '../app.js';
import { supabaseAdmin } from '../config/supabase.js';

async function runMembershipFlowTest() {
  const server = app.listen(0);
  const base = `http://127.0.0.1:${server.address().port}`;
  const ts = Date.now();

  let studentToken = '';
  let boardToken = '';

  try {
    // Grab two sample clubs for isolation + flow testing
    const { data: clubs, error: clubErr } = await supabaseAdmin
      .from('clubs')
      .select('id, name')
      .eq('is_active', true)
      .limit(2);

    assert.ok(!clubErr && clubs && clubs.length >= 1, 'Need at least 1 seeded club in Supabase');
    const clubA = clubs[0];

    // 1. Signup test student & test board user
    const studentRes = await fetch(`${base}/api/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        full_name: 'Flow Test Student',
        email: `flow.student.${ts}@example.com`,
        password: 'Password123!',
        kvkk_consent: true,
      }),
    });
    const studentData = await studentRes.json();
    assert.equal(studentRes.status, 201, 'Student signup should succeed');
    studentToken = studentData.session.access_token;

    const boardRes = await fetch(`${base}/api/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        full_name: 'Flow Test Board',
        email: `flow.board.${ts}@example.com`,
        password: 'Password123!',
        kvkk_consent: true,
      }),
    });
    const boardData = await boardRes.json();
    assert.equal(boardRes.status, 201, 'Board signup should succeed');
    boardToken = boardData.session.access_token;

    // Assign board user to clubA
    await supabaseAdmin
      .from('users')
      .update({ role: 'board_member', board_club_id: clubA.id })
      .eq('id', boardData.user.id);

    // 2. Apply to clubA -> 201 pending
    const apply1 = await fetch(`${base}/api/memberships/apply`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${studentToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ club_id: clubA.id }),
    });
    const apply1Json = await apply1.json();
    assert.equal(apply1.status, 201, 'Initial application should return 201');
    assert.equal(apply1Json.membership.status, 'pending');
    assert.equal(apply1Json.membership.joined_at, null);
    const membershipId = apply1Json.membership.id;
    console.log('  [OK] 1. Apply -> 201 pending (joined_at: null)');

    // 3. Duplicate application guard -> 409
    const applyDup = await fetch(`${base}/api/memberships/apply`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${studentToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ club_id: clubA.id }),
    });
    assert.equal(applyDup.status, 409, 'Duplicate pending application must return 409');
    console.log('  [OK] 2. Duplicate application guard -> 409 Conflict');

    // 4. Board approves -> 200 active + automatic joined_at
    const approveRes = await fetch(`${base}/api/memberships/${membershipId}/review`, {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${boardToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ decision: 'approve' }),
    });
    const approveJson = await approveRes.json();
    assert.equal(approveRes.status, 200, 'Board approval should succeed');
    assert.equal(approveJson.membership.status, 'active');
    assert.ok(approveJson.membership.joined_at, 'joined_at must be automatically populated');
    const savedJoinDate = approveJson.membership.joined_at;
    console.log('  [OK] 3. Approve -> 200 active (joined_at auto-set)');

    // 5. Invalid transition: re-review active membership -> 409
    const reReview = await fetch(`${base}/api/memberships/${membershipId}/review`, {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${boardToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ decision: 'reject' }),
    });
    assert.equal(reReview.status, 409, 'Reviewing active membership must return 409');
    console.log('  [OK] 4. Invalid transition (active -> rejected) -> 409 Conflict');

    // 6. Deactivate active member -> 200 inactive + joined_at preserved
    const deactRes = await fetch(`${base}/api/memberships/${membershipId}/deactivate`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${boardToken}` },
    });
    const deactJson = await deactRes.json();
    assert.equal(deactRes.status, 200, 'Deactivation should succeed');
    assert.equal(deactJson.membership.status, 'inactive');
    assert.equal(deactJson.membership.joined_at, savedJoinDate, 'joined_at must be preserved');
    console.log('  [OK] 5. Deactivate -> 200 inactive (joined_at preserved)');

    // 7. Invalid transition: deactivate already inactive member -> 409
    const deactAgain = await fetch(`${base}/api/memberships/${membershipId}/deactivate`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${boardToken}` },
    });
    assert.equal(deactAgain.status, 409, 'Deactivating inactive member must return 409');
    console.log('  [OK] 6. Invalid transition (inactive -> inactive) -> 409 Conflict');

    console.log('\nAll membership flow checks PASSED.');
  } finally {
    // Cleanup temporary test accounts via KVKK deletion
    for (const token of [studentToken, boardToken]) {
      if (!token) continue;
      await fetch(`${base}/api/auth/account`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ confirm: 'DELETE' }),
      }).catch(() => {});
    }
    server.close();
  }
}

runMembershipFlowTest().catch((err) => {
  console.error('Membership flow test FAILED:', err);
  process.exit(1);
});
