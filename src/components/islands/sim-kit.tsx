import { useEffect, useRef, useState, type ReactNode, type RefObject } from 'react';

export function useCanvas(aspect = 0.56, maxH = 560) {
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [size, setSize] = useState({ w: 800, h: 450, dpr: 1 });
  useEffect(() => {
    const el = wrap.current; if (!el) return;
    const fit = () => {
      // Never taller than the screen allows, so the stage and its buttons are visible together.
      const room = Math.max(240, window.innerHeight - 230);
      const w = el.clientWidth, h = Math.min(maxH, room, Math.max(240, Math.round(w * aspect)));
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      if (canvas.current) { canvas.current.width = Math.round(w * dpr); canvas.current.height = Math.round(h * dpr); }
      setSize({ w, h, dpr });
    };
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    window.addEventListener('resize', fit);
    return () => { ro.disconnect(); window.removeEventListener('resize', fit); };
  }, [aspect, maxH]);
  return { wrap, canvas, size };
}

export function useInView(ref: RefObject<Element | null>, margin = '200px') {
  const [v, setV] = useState(false);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const io = new IntersectionObserver(([e]) => setV(e.isIntersecting), { rootMargin: margin });
    io.observe(el);
    return () => io.disconnect();
  }, [ref, margin]);
  return v;
}

export function SimShell({ kicker, title, controls, footer, children, progress, progressLabel }: {
  kicker: string; title: string; controls?: ReactNode; footer?: ReactNode; children: ReactNode; progress?: number; progressLabel?: string;
}) {
  const stage = (
    <div className="min-w-0">
      <div className="sim-stage relative overflow-hidden rounded-xl border border-white/10 bg-basalt-950">{children}</div>
      {progress !== undefined && (
        <div className="relative mt-3 flex items-center gap-3">
          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/10">
            <div className="h-full rounded-full bg-gradient-to-r from-sky via-olivine to-magma" style={{ width: `${progress * 100}%` }} />
          </div>
          {progressLabel && <span className="font-mono text-xs text-slate">{progressLabel}</span>}
        </div>
      )}
    </div>
  );
  return (
    <div className="specimen scroll-mt-24 p-4 md:p-5">
      <div className="relative flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow">{kicker}</p>
          <h3 className="display mt-1 text-xl md:text-2xl">{title}</h3>
        </div>
        {controls}
      </div>
      {footer ? (
        // Stage on the left, explanation and action buttons on the right, so both fit on one screen.
        <div className="relative mt-3 grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(16rem,22rem)] lg:items-center">
          {stage}
          <div className="sim-side lg:[&>div]:!grid-cols-1">{footer}</div>
        </div>
      ) : <div className="relative mt-3">{stage}</div>}
    </div>
  );
}

export function Seg<T extends string>({ value, options, onChange, label }: { value: T; options: { id: T; label: string }[]; onChange: (v: T) => void; label: string }) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {options.map((o) => (
        <button key={o.id} onClick={() => onChange(o.id)} aria-pressed={value === o.id}
          className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${value === o.id ? 'border-magma bg-magma/15 text-quartz' : 'border-white/15 text-slate hover:border-white/40'}`}>{o.label}</button>
      ))}
    </div>
  );
}
