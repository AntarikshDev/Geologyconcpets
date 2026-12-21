// Cloudflare Pages Function: stores free-demo requests in D1.
// Bindings (set in the Cloudflare dashboard): DB (D1 database), optional TURNSTILE_SECRET.
interface Env { DB?: D1Database; TURNSTILE_SECRET?: string }

const clean = (v: FormDataEntryValue | null, max = 120) => String(v ?? '').trim().slice(0, max);

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const form = await request.formData();
  if (clean(form.get('company'))) return new Response('ok'); // honeypot
  const name = clean(form.get('name')), phone = clean(form.get('phone'), 20), email = clean(form.get('email'));
  if (!name || !/^[0-9+ ]{10,15}$/.test(phone) || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return new Response('Invalid', { status: 400 });

  if (env.TURNSTILE_SECRET) {
    const token = clean(form.get('cf-turnstile-response'), 2048);
    const r = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body: new URLSearchParams({ secret: env.TURNSTILE_SECRET, response: token }) });
    const out = await r.json<{ success: boolean }>();
    if (!out.success) return new Response('Verification failed', { status: 403 });
  }

  if (!env.DB) return new Response('Storage not configured', { status: 503 });
  await env.DB.prepare('INSERT INTO demo_requests (name, phone, email, exam, mode, source, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)')
    .bind(name, phone, email, clean(form.get('exam'), 40), clean(form.get('mode'), 40), clean(form.get('source'), 40), new Date().toISOString())
    .run();
  return new Response('ok');
};
