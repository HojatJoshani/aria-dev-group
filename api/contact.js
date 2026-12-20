export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.status(405).json({ ok: false, error: 'Method not allowed' });
    return;
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
    const name = String(body.name || '').trim().slice(0, 120);
    const org = String(body.org || '').trim().slice(0, 120);
    const contact = String(body.contact || '').trim().slice(0, 200);
    const message = String(body.message || '').trim().slice(0, 4000);

    if (!name || !contact || !message) {
      res.status(400).json({ ok: false, error: 'نام، راه تماس و پیام لازم است.' });
      return;
    }

    const key = process.env.RESEND_API_KEY;
    const to = process.env.CONTACT_TO || 'hello@ariadevgroup.ir';
    const from = process.env.RESEND_FROM || 'Aria Website <onboarding@resend.dev>';

    if (!key) {
      // No key configured: return a clear error so frontend can fallback.
      res.status(503).json({ ok: false, error: 'email_not_configured' });
      return;
    }

    const subject = `پیام جدید سایت آریا — ${name}${org ? ' (' + org + ')' : ''}`;
    const text = [
      `نام: ${name}`,
      `سازمان: ${org || '-'}`,
      `راه تماس: ${contact}`,
      '',
      'پیام:',
      message,
    ].join('\n');

    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${key}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to: [to],
        subject,
        text,
        reply_to: contact.includes('@') ? contact : undefined,
      }),
    });

    const data = await r.json().catch(() => ({}));
    if (!r.ok) {
      console.error('Resend error', r.status, data);
      res.status(502).json({ ok: false, error: 'send_failed' });
      return;
    }

    res.status(200).json({ ok: true, id: data.id || null });
  } catch (err) {
    console.error('Contact handler error', err);
    res.status(500).json({ ok: false, error: 'server_error' });
  }
}
