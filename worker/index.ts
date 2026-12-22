// Cloudflare Worker: serves the static site from ./dist and handles the free-demo form.
// Each request is emailed to the admin inbox through Cloudflare Email Service, and also saved to D1 if a DB is bound.
// Bindings (wrangler.toml): ASSETS (static files), EMAIL (send_email), optional DB (D1), optional TURNSTILE_SECRET.

interface SendEmail { send(msg: { to: string | string[]; from: string | { email: string; name?: string }; replyTo?: string; subject: string; text?: string; html?: string }): Promise<unknown> }
interface Env {
  ASSETS: { fetch(req: Request): Promise<Response> };
  EMAIL?: SendEmail;
  DB?: D1Database;
  TURNSTILE_SECRET?: string;
  ADMIN_EMAIL?: string; // defaults to admin@geologyconcepts.com
  FROM_EMAIL?: string; // an address on a domain onboarded to Email Service
}

const clean = (v: FormDataEntryValue | null, max = 120) => String(v ?? '').trim().slice(0, max);
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

async function demo(request: Request, env: Env): Promise<Response> {
  const form = await request.formData();
  if (clean(form.get('company'))) return new Response('ok'); // honeypot: bots fill the hidden field
  const lead = {
    name: clean(form.get('name')), phone: clean(form.get('phone'), 20), email: clean(form.get('email')),
    exam: clean(form.get('exam'), 40), mode: clean(form.get('mode'), 40), source: clean(form.get('source'), 40),
  };
  if (!lead.name || !/^[0-9+ ]{10,15}$/.test(lead.phone) || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(lead.email)) return new Response('Invalid', { status: 400 });

  if (env.TURNSTILE_SECRET) {
    const token = clean(form.get('cf-turnstile-response'), 2048);
    const r = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body: new URLSearchParams({ secret: env.TURNSTILE_SECRET, response: token }) });
    if (!(await r.json<{ success: boolean }>()).success) return new Response('Verification failed', { status: 403 });
  }

  const when = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });
  const rows: [string, string][] = [['Name', lead.name], ['Mobile / WhatsApp', lead.phone], ['Email', lead.email], ['Target exam', lead.exam], ['Interested in', lead.mode], ['Found us via', lead.source || '-'], ['Received', `${when} IST`]];
  let delivered = false;

  if (env.EMAIL) {
    await env.EMAIL.send({
      to: env.ADMIN_EMAIL ?? 'admin@geologyconcepts.com',
      from: { email: env.FROM_EMAIL ?? 'website@geologyconcepts.com', name: 'Geology Concepts website' },
      replyTo: lead.email,
      subject: `New free demo request: ${lead.name} (${lead.exam})`,
      text: rows.map(([k, v]) => `${k}: ${v}`).join('\n'),
      html: `<h2 style="font-family:sans-serif">New free 5-day demo request</h2><table style="font-family:sans-serif;border-collapse:collapse">${rows.map(([k, v]) => `<tr><td style="padding:6px 12px;color:#666">${esc(k)}</td><td style="padding:6px 12px"><b>${esc(v)}</b></td></tr>`).join('')}</table><p style="font-family:sans-serif"><a href="https://wa.me/${lead.phone.replace(/[^0-9]/g, '').replace(/^(?=[6-9]\d{9}$)/, '91')}">Reply on WhatsApp</a></p>`,
    });
    delivered = true;
  }
  if (env.DB) {
    await env.DB.prepare('INSERT INTO demo_requests (name, phone, email, exam, mode, source, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)')
      .bind(lead.name, lead.phone, lead.email, lead.exam, lead.mode, lead.source, new Date().toISOString()).run();
    delivered = true;
  }
  return delivered ? new Response('ok') : new Response('Form delivery not configured', { status: 503 });
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname === '/api/demo') {
      if (request.method !== 'POST') return new Response('Method not allowed', { status: 405, headers: { Allow: 'POST' } });
      try { return await demo(request, env); } catch (e) { console.error(e); return new Response('Server error', { status: 500 }); }
    }
    return env.ASSETS.fetch(request);
  },
};
