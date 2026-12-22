import { site } from '@/data/site';
import { useEffect, useMemo, useRef, useState } from 'react';
import { questions, mohsBadges } from '@/data/quiz';

const PER_DAY = 5, SECONDS = 6 * 60;

function istDate(d = new Date()) { return new Date(d.getTime() + 5.5 * 3600e3).toISOString().slice(0, 10); }
function pickForDay(day: string, n = PER_DAY) {
  let h = 0; for (const c of day) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const idx = questions.map((_, i) => i);
  for (let i = idx.length - 1; i > 0; i--) { h = (h * 1103515245 + 12345) >>> 0; const j = h % (i + 1); [idx[i], idx[j]] = [idx[j], idx[i]]; }
  return idx.slice(0, n).map((i) => questions[i]);
}

interface Saved { lastDay: string; streak: number; best: number; results: Record<string, number> }
function load(): Saved { try { return JSON.parse(localStorage.getItem('gc-quiz') || '') as Saved; } catch { return { lastDay: '', streak: 0, best: 0, results: {} }; } }

export default function DailyQuiz({ compact = false }: { compact?: boolean }) {
  const day = useMemo(() => istDate(), []);
  const qs = useMemo(() => pickForDay(day), [day]);
  const [started, setStarted] = useState(false);
  const [i, setI] = useState(0);
  const [ans, setAns] = useState<(number | null)[]>(Array(PER_DAY).fill(null));
  const [left, setLeft] = useState(SECONDS);
  const [finished, setFinished] = useState(false);
  const [saved, setSaved] = useState<Saved | null>(null);
  const [copied, setCopied] = useState(false);
  const ansRef = useRef(ans); ansRef.current = ans;

  useEffect(() => { const s = load(); setSaved(s); if (s.results[day] !== undefined) setFinished(true); }, [day]);
  useEffect(() => {
    if (!started || finished) return;
    const id = setInterval(() => setLeft((l) => { if (l <= 1) { clearInterval(id); finish(); return 0; } return l - 1; }), 1000);
    return () => clearInterval(id);
  }, [started, finished]);

  const score = ans.reduce<number>((s, a, k) => s + (a === null ? 0 : a === qs[k].answer ? 4 : -1), 0);

  function finish() {
    setFinished(true);
    const s = load();
    if (s.results[day] === undefined) {
      const yesterday = istDate(new Date(Date.now() - 864e5));
      const streak = s.lastDay === yesterday ? s.streak + 1 : s.lastDay === day ? s.streak : 1;
      const next: Saved = { lastDay: day, streak, best: Math.max(s.best, streak), results: { ...s.results, [day]: scoreNow() } };
      localStorage.setItem('gc-quiz', JSON.stringify(next)); setSaved(next);
    }
  }
  const scoreNow = () => ansRef.current.reduce<number>((s, a, k) => s + (a === null ? 0 : a === qs[k].answer ? 4 : -1), 0);

  const streak = saved?.streak ?? 0;
  const badge = [...mohsBadges].reverse().find((b) => streak >= b.day);
  const nextBadge = mohsBadges.find((b) => b.day > streak);
  const todayScore = saved?.results[day] ?? score;

  const share = async () => {
    const text = `I scored ${todayScore}/20 on today's Geology Concepts Daily Core Sample quiz. Streak: ${streak} day${streak === 1 ? '' : 's'} (${badge?.name ?? 'Talc'}). Can you beat it?`;
    const url = 'https://geologyconcepts.com/daily-quiz/';
    try { if (navigator.share) { await navigator.share({ title: 'Daily Core Sample', text, url }); return; } } catch { /* cancelled */ }
    await navigator.clipboard?.writeText(`${text} ${url}`); setCopied(true); setTimeout(() => setCopied(false), 2000);
  };

  const box = 'specimen p-5 md:p-7';

  if (!started && !finished) {
    return (
      <div className={box}>
        <div className="relative flex flex-wrap items-center justify-between gap-6">
          <div>
            <p className="eyebrow">Daily Core Sample · {day}</p>
            <h3 className="display mt-2 text-3xl md:text-4xl">5 questions. 6 minutes.</h3>
            <p className="mt-2 max-w-lg text-sm text-slate">Exam pattern: +4 for correct, −1 for wrong, 0 for skipped. A fresh core is drilled every day at midnight IST.</p>
          </div>
          <div className="text-right">
            <p className="font-mono text-xs text-slate">Your streak</p>
            <p className="display text-4xl text-sandstone">{streak} <span className="text-base text-slate">days</span></p>
            {badge && <p className="text-xs text-olivine">Badge: {badge.name}</p>}
          </div>
        </div>
        <button className="btn btn-magma relative mt-6" onClick={() => setStarted(true)}>Drill today's core</button>
      </div>
    );
  }

  if (finished) {
    return (
      <div className={box}>
        <div className="relative grid gap-6 md:grid-cols-[1fr_auto]">
          <div>
            <p className="eyebrow">Today's core sample · {day}</p>
            <h3 className="display mt-2 text-4xl md:text-5xl"><span className="grad-text">{todayScore}</span> / 20</h3>
            <p className="mt-2 text-sm text-slate">Streak: {streak} day{streak === 1 ? '' : 's'}{badge ? `, badge ${badge.name}` : ''}.{nextBadge ? ` Reach ${nextBadge.day} days for ${nextBadge.name}.` : ' You have reached Diamond.'}</p>
          </div>
          <div className="flex items-start gap-2">
            <button className="btn btn-ghost !py-2 text-sm" onClick={share}>{copied ? 'Copied' : 'Share score'}</button>
            <a className="btn btn-magma !py-2 text-sm" href={site.whatsappDemo} target="_blank" rel="noopener">Join the free demo</a>
          </div>
        </div>
        {!compact && (
          <ol className="relative mt-6 space-y-4">
            {qs.map((q, k) => (
              <li key={q.id} className="rounded-xl border border-white/10 bg-white/[.02] p-4">
                <p className="text-xs text-slate">{q.topic}</p>
                <p className="mt-1 font-medium">{k + 1}. {q.q}</p>
                <p className="mt-2 text-sm"><span className="text-olivine">Answer: {q.options[q.answer]}</span>{ans[k] !== null && ans[k] !== q.answer && <span className="text-magma"> · You chose {q.options[ans[k]!]}</span>}</p>
                <p className="mt-1 text-sm text-slate">{q.why}</p>
              </li>
            ))}
          </ol>
        )}
        {compact && <a href="/daily-quiz/" className="relative mt-4 inline-block text-sm text-sky hover:underline">See full solutions</a>}
      </div>
    );
  }

  const q = qs[i];
  const mm = String(Math.floor(left / 60)).padStart(2, '0'), ss = String(left % 60).padStart(2, '0');
  return (
    <div className={box}>
      <div className="relative flex items-center justify-between">
        <p className="eyebrow">Question {i + 1} of {PER_DAY} · {q.topic}</p>
        <p className={`font-mono text-sm ${left < 60 ? 'text-magma' : 'text-slate'}`} aria-label="Time left">{mm}:{ss}</p>
      </div>
      <div className="relative mt-3 flex gap-1">{qs.map((_, k) => <span key={k} className={`h-1.5 flex-1 rounded-full ${k < i ? 'bg-olivine' : k === i ? 'bg-sandstone' : 'bg-white/10'}`} />)}</div>
      <h3 className="relative mt-5 text-lg font-semibold md:text-xl">{q.q}</h3>
      <div className="relative mt-4 grid gap-2 md:grid-cols-2">
        {q.options.map((o, k) => (
          <button key={k} onClick={() => setAns((a) => a.map((x, j) => (j === i ? k : x)))} aria-pressed={ans[i] === k}
            className={`rounded-xl border px-4 py-3 text-left text-sm transition ${ans[i] === k ? 'border-sky bg-sky/10' : 'border-white/15 hover:border-white/40'}`}>
            <span className="mr-2 font-mono text-slate">{'ABCD'[k]}</span>{o}
          </button>
        ))}
      </div>
      <div className="relative mt-5 flex justify-between">
        <button className="text-sm text-slate hover:text-quartz disabled:opacity-30" disabled={i === 0} onClick={() => setI(i - 1)}>Back</button>
        <div className="flex gap-2">
          {ans[i] !== null && <button className="text-sm text-slate hover:text-quartz" onClick={() => setAns((a) => a.map((x, j) => (j === i ? null : x)))}>Clear</button>}
          {i < PER_DAY - 1 ? <button className="btn btn-ghost !py-2 text-sm" onClick={() => setI(i + 1)}>{ans[i] === null ? 'Skip' : 'Next'}</button>
            : <button className="btn btn-magma !py-2 text-sm" onClick={finish}>Submit</button>}
        </div>
      </div>
    </div>
  );
}
