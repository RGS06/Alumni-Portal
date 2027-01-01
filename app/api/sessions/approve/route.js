import { createClient } from '@supabase/supabase-js';
import { NextResponse } from 'next/server';

export async function POST(request) {
  try {
    const authHeader = request.headers.get('authorization') || '';
    const token = authHeader.replace(/^Bearer\s+/i, '').trim();
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    const supabase = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: `Bearer ${token}` } },
    });

    const { data: { user }, error: userError } = await supabase.auth.getUser(token);
    if (userError || !user) {
      return NextResponse.json({ error: 'Invalid session' }, { status: 401 });
    }

    const { data: adminProfile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .maybeSingle();

    const role = adminProfile?.role || user.user_metadata?.role;
    if (!['admin', 'superadmin'].includes(role)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const { requestId, action, adminNotes } = await request.json();
    if (!requestId || !['approve', 'reject'].includes(action)) {
      return NextResponse.json({ error: 'Invalid request payload' }, { status: 400 });
    }

    const { data: sessionReq, error: reqErr } = await supabase
      .from('session_requests')
      .select('*')
      .eq('id', requestId)
      .single();

    if (reqErr || !sessionReq) {
      return NextResponse.json({ error: 'Session request not found' }, { status: 404 });
    }

    const newStatus = action === 'approve' ? 'approved' : 'rejected';
    const { error: updateErr } = await supabase
      .from('session_requests')
      .update({
        status: newStatus,
        admin_notes: adminNotes?.trim() || null,
        reviewed_by: user.id,
        reviewed_at: new Date().toISOString(),
      })
      .eq('id', requestId);

    if (updateErr) {
      return NextResponse.json({ error: updateErr.message }, { status: 500 });
    }

    if (action === 'reject') {
      return NextResponse.json({ ok: true, status: 'rejected', emailSent: false });
    }

    // Look up department coordinator email
    const { data: coord } = await supabase
      .from('department_coordinators')
      .select('*')
      .eq('department', sessionReq.target_department)
      .maybeSingle();

    const coordinatorEmail = coord?.coordinator_email || 'alumni@sode-edu.in';
    const coordinatorName = coord?.coordinator_name || `${sessionReq.target_department} Coordinator`;

    const subject = `[SMVITMAA] Approved Alumni Session Request: ${sessionReq.topic}`;
    const bodyText = [
      `Hello ${coordinatorName},`,
      '',
      `An alumni session request for ${sessionReq.target_department} has been approved by the Admin.`,
      '',
      `Alumni Name: ${sessionReq.alumni_name}`,
      `Email: ${sessionReq.alumni_email}`,
      sessionReq.alumni_phone ? `Phone: ${sessionReq.alumni_phone}` : null,
      sessionReq.batch ? `Batch: ${sessionReq.batch}` : null,
      `Session Type: ${sessionReq.session_type}`,
      `Topic: ${sessionReq.topic}`,
      sessionReq.preferred_date ? `Preferred Date: ${sessionReq.preferred_date}` : null,
      sessionReq.description ? `Outline: ${sessionReq.description}` : null,
      adminNotes ? `Admin Note: ${adminNotes}` : null,
      '',
      'Please coordinate directly with the alumnus to schedule the session.',
      '— SMVITM Alumni Association Portal',
    ].filter(Boolean).join('\n');

    const mailtoUrl = `mailto:${encodeURIComponent(coordinatorEmail)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyText)}`;

    // Send automatically via Resend if RESEND_API_KEY is configured
    let emailSent = false;
    const resendKey = process.env.RESEND_API_KEY;
    if (resendKey && coordinatorEmail) {
      const fromEmail = process.env.RESEND_FROM_EMAIL || 'SMVITMAA Portal <onboarding@resend.dev>';
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: fromEmail,
          to: [coordinatorEmail],
          reply_to: sessionReq.alumni_email,
          subject,
          text: bodyText,
        }),
      });
      emailSent = res.ok;
    }

    return NextResponse.json({
      ok: true,
      status: 'approved',
      emailSent,
      coordinatorEmail,
      coordinatorName,
      mailtoUrl,
    });
  } catch (err) {
    return NextResponse.json({ error: err.message || 'Server error' }, { status: 500 });
  }
}
