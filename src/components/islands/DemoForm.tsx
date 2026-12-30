import { useState } from 'react';

const EXAMS = ['IIT-JAM', 'GATE', 'CSIR-NET', 'UPSC CGSE', 'BARC OCES', 'GATE + NET + UPSC combined'];
const WA = 'https://wa.me/918828227737';

// Ad details Google adds to the landing page link. Sent with the lead so the sheet shows which campaign it came from.
const TRACKING = ['gclid', 'gbraid', 'wbraid', 'utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content'];

/** `ads` is the Google Ads landing page version: its leads go to their own tab in the sheet. */
export default function DemoForm({ dense = false, ads = false }: { dense?: boolean; ads?: boolean }) {
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'error'>('idle');
  const [form, setForm] = useState({ name: '', phone: '', email: '', exam: 'IIT-JAM', mode: 'Online', source: '' });
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault(); setState('sending');
    const data = new FormData(e.currentTarget);
    if (ads) {
      const query = new URLSearchParams(location.search);
      data.set('form', 'google-ads');
      TRACKING.forEach((k) => { const v = query.get(k); if (v) data.set(k, v); });
    }
    try {
      const r = await fetch('/api/demo', { method: 'POST', body: data });
      if (!r.ok) throw new Error(String(r.status));
      setState('done');
    } catch { setState('error'); }
  };

  const waText = encodeURIComponent(`Hi Geology Concepts, I'd like the free 5-day demo. Name: ${form.name}. Exam: ${form.exam}. Mode: ${form.mode}.`);

  if (state === 'done') return (
    <div className="specimen p-8 text-center" role="status">
      <p className="display text-3xl grad-text">Sample collected</p>
      <p className="mt-3 text-sm text-slate">Thanks, {form.name.split(' ')[0] || 'there'}. Your details have reached our team. We will WhatsApp you the demo schedule within a day.</p>
      <a href={`${WA}?text=${waText}`} className="btn btn-ghost mt-5" rel="noopener">Message us on WhatsApp now</a>
    </div>
  );

  const input = 'w-full rounded-xl border border-white/15 bg-basalt-950/60 px-4 py-3 text-base text-quartz outline-none transition placeholder:text-slate/60 focus:border-sky';
  return (
    <form onSubmit={submit} className={`specimen grid gap-3 ${dense ? 'p-5' : 'p-6 md:p-8'}`}>
      <div className="relative grid gap-3 md:grid-cols-2">
        <label className="grid gap-1.5 text-sm text-slate">Full name<input required name="name" autoComplete="name" className={input} value={form.name} onChange={set('name')} /></label>
        <label className="grid gap-1.5 text-sm text-slate">Mobile (WhatsApp)<input required name="phone" type="tel" inputMode="tel" autoComplete="tel" pattern="[0-9+ ]{10,15}" className={input} value={form.phone} onChange={set('phone')} /></label>
        <label className="grid gap-1.5 text-sm text-slate md:col-span-2">Email<input required name="email" type="email" autoComplete="email" className={input} value={form.email} onChange={set('email')} /></label>
        <label className="grid gap-1.5 text-sm text-slate">Target exam<select name="exam" className={input} value={form.exam} onChange={set('exam')}>{EXAMS.map((x) => <option key={x}>{x}</option>)}</select></label>
        <label className="grid gap-1.5 text-sm text-slate">Interested in<select name="mode" className={input} value={form.mode} onChange={set('mode')}><option>Online</option><option>Offline (Pune)</option><option>Recorded course</option></select></label>
        {!ads && <label className="grid gap-1.5 text-sm text-slate md:col-span-2">How did you find us? (optional)<select name="source" className={input} value={form.source} onChange={set('source')}><option value="">Select one</option><option>YouTube</option><option>Instagram</option><option>Google search</option><option>Telegram</option><option>A friend</option></select></label>}
        <input type="text" name="company" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
      </div>
      <button disabled={state === 'sending'} className="btn btn-magma relative mt-2 justify-center disabled:opacity-60">{state === 'sending' ? 'Sending...' : 'Book my free 5-day demo'}</button>
      {state === 'error' && <p className="relative text-sm text-magma" role="alert">We could not send that just now. <a className="underline" href={`${WA}?text=${waText}`} rel="noopener">Book on WhatsApp instead</a>.</p>}
      <p className="relative text-sm text-slate">We'll only use these details to contact you about the demo.</p>
    </form>
  );
}
