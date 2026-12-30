// Cloudflare Worker: serves the static site from ./dist and handles the free-demo and Google Ads forms.
// Each lead is added to the Google Sheet, emailed to the admin inbox, and saved to D1 if a DB is bound.
// These run independently: the visitor sees success if at least one of them kept the lead.
// Bindings: ASSETS (static files), EMAIL (send_email), secret SHEET_WEBHOOK_URL (google-sheets/leads.gs web app),
// optional DB (D1), optional TURNSTILE_SECRET.

interface SendEmail { send(msg: { to: string | string[]; from: string | { email: string; name?: string }; replyTo?: string; subject: string; text?: string; html?: string }): Promise<unknown> }
interface Env {
  ASSETS: { fetch(req: Request): Promise<Response> };
  EMAIL?: SendEmail;
  DB?: D1Database;
  SHEET_WEBHOOK_URL?: string; // Apps Script web app URL; set as a secret, never in this repo
  TURNSTILE_SECRET?: string;
  ADMIN_EMAIL?: string; // defaults to admin@geologyconcepts.com
  FROM_EMAIL?: string; // an address on a domain onboarded to Email Service
}

const clean = (v: FormDataEntryValue | null, max = 120) => String(v ?? '').trim().slice(0, max);
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

const TRACKING = ['gclid', 'gbraid', 'wbraid', 'utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content'] as const;

async function saveToSheet(url: string, lead: Record<string, string>): Promise<void> {
  // Apps Script answers through a redirect, and returns 200 with an HTML page when it is misconfigured, so check the JSON.
  const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(lead), signal: AbortSignal.timeout(15000) });
  const body = await r.text();
  let ok = false;
  try { ok = JSON.parse(body).ok === true; } catch { /* not JSON */ }
  if (!ok) throw new Error(`Sheet refused the lead: HTTP ${r.status} ${body.slice(0, 200)}`);
}

async function demo(request: Request, env: Env): Promise<Response> {
  const form = await request.formData();
  if (clean(form.get('company'))) return new Response('ok'); // honeypot: bots fill the hidden field
  const lead = {
    name: clean(form.get('name')), phone: clean(form.get('phone'), 20), email: clean(form.get('email')),
    exam: clean(form.get('exam'), 40), mode: clean(form.get('mode'), 40), source: clean(form.get('source'), 40),
  };
  const isAd = form.get('form') === 'google-ads';
  const tracking = Object.fromEntries(isAd ? TRACKING.map((k) => [k, clean(form.get(k), 300)]) : []);
  if (!lead.name || !/^[0-9+ ]{10,15}$/.test(lead.phone) || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(lead.email)) return new Response('Invalid', { status: 400 });

  if (env.TURNSTILE_SECRET) {
    const token = clean(form.get('cf-turnstile-response'), 2048);
    const r = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body: new URLSearchParams({ secret: env.TURNSTILE_SECRET, response: token }) });
    if (!(await r.json<{ success: boolean }>()).success) return new Response('Verification failed', { status: 403 });
  }

  const when = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });
  const rows: [string, string][] = [['Name', lead.name], ['Mobile / WhatsApp', lead.phone], ['Email', lead.email], ['Target exam', lead.exam], ['Interested in', lead.mode], ['Found us via', lead.source || '-'], ['Form', isAd ? 'Google Ads page' : 'Website'], ...(tracking.utm_campaign ? [['Campaign', tracking.utm_campaign] as [string, string]] : []), ['Received', `${when} IST`]];
  const jobs: Promise<unknown>[] = [];

  if (env.SHEET_WEBHOOK_URL) jobs.push(saveToSheet(env.SHEET_WEBHOOK_URL, { form: isAd ? 'google-ads' : 'website', ...lead, ...tracking }));
  if (env.EMAIL) {
    jobs.push(env.EMAIL.send({
      to: env.ADMIN_EMAIL ?? 'admin@geologyconcepts.com',
      from: { email: env.FROM_EMAIL ?? 'website@geologyconcepts.com', name: 'Geology Concepts website' },
      replyTo: lead.email,
      subject: `New ${isAd ? 'Google Ads lead' : 'free demo request'}: ${lead.name} (${lead.exam})`,
      text: rows.map(([k, v]) => `${k}: ${v}`).join('\n'),
      html: `<h2 style="font-family:sans-serif">New free 5-day demo request</h2><table style="font-family:sans-serif;border-collapse:collapse">${rows.map(([k, v]) => `<tr><td style="padding:6px 12px;color:#666">${esc(k)}</td><td style="padding:6px 12px"><b>${esc(v)}</b></td></tr>`).join('')}</table><p style="font-family:sans-serif"><a href="https://wa.me/${lead.phone.replace(/[^0-9]/g, '').replace(/^(?=[6-9]\d{9}$)/, '91')}">Reply on WhatsApp</a></p>`,
    }));
  }
  if (env.DB) {
    jobs.push(env.DB.prepare('INSERT INTO demo_requests (name, phone, email, exam, mode, source, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)')
      .bind(lead.name, lead.phone, lead.email, lead.exam, lead.mode, lead.source, new Date().toISOString()).run());
  }
  if (!jobs.length) return new Response('Form delivery not configured', { status: 503 });
  const results = await Promise.allSettled(jobs);
  for (const r of results) if (r.status === 'rejected') console.error('Lead delivery failed:', r.reason);
  return results.some((r) => r.status === 'fulfilled') ? new Response('ok') : new Response('Lead delivery failed', { status: 502 });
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
