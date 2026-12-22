import { useEffect, useMemo, useRef, useState } from 'react';
import { SimShell, useCanvas, useInView, Seg } from './sim-kit';

type V = [number, number];
const RC = 3480 / 6371; // outer core radius as a fraction of Earth's radius
const RI = 1220 / 6371;
const VP_M = 1, VP_C = 0.65, VS_M = 0.56;

const sub = (a: V, b: V): V => [a[0] - b[0], a[1] - b[1]];
const add = (a: V, b: V): V => [a[0] + b[0], a[1] + b[1]];
const mul = (a: V, k: number): V => [a[0] * k, a[1] * k];
const dot = (a: V, b: V) => a[0] * b[0] + a[1] * b[1];
const len = (a: V) => Math.hypot(a[0], a[1]);
const norm = (a: V): V => mul(a, 1 / len(a));

function hitCircle(o: V, d: V, r: number, inside: boolean): number | null {
  const b = dot(o, d), c = dot(o, o) - r * r, disc = b * b - c;
  if (disc < 0) return null;
  const s = Math.sqrt(disc), t1 = -b - s, t2 = -b + s;
  if (inside) return t2 > 1e-6 ? t2 : null;
  return t1 > 1e-6 ? t1 : null;
}

function refract(d: V, n: V, eta: number): V | null {
  // n points against d
  const cosi = -dot(n, d), k = 1 - eta * eta * (1 - cosi * cosi);
  if (k < 0) return null;
  return norm(add(mul(d, eta), mul(n, eta * cosi - Math.sqrt(k))));
}

interface Seg3 { a: V; b: V; v: number }
function trace(takeoff: number, wave: 'P' | 'S'): { segs: Seg3[]; stopped: boolean } {
  const E: V = [0, -1];
  let o = E, d: V = norm([Math.sin(takeoff), Math.cos(takeoff)]);
  const segs: Seg3[] = [];
  const tc = hitCircle(o, d, RC, false), ts = hitCircle(o, d, 1, true)!;
  if (tc === null || tc > ts) { segs.push({ a: o, b: add(o, mul(d, ts)), v: wave === 'P' ? VP_M : VS_M }); return { segs, stopped: false }; }
  const p1 = add(o, mul(d, tc)); segs.push({ a: o, b: p1, v: wave === 'P' ? VP_M : VS_M });
  if (wave === 'S') return { segs, stopped: true };
  const n1 = norm(p1); const d2 = refract(d, n1, VP_C / VP_M);
  if (!d2) return { segs, stopped: true };
  const t2 = hitCircle(p1, d2, RC, true)!; const p2 = add(p1, mul(d2, t2)); segs.push({ a: p1, b: p2, v: VP_C });
  const d3 = refract(d2, mul(norm(p2), -1), VP_M / VP_C) ?? d2;
  const t3 = hitCircle(p2, d3, 1, true)!; segs.push({ a: p2, b: add(p2, mul(d3, t3)), v: VP_M });
  return { segs, stopped: false };
}

export default function SeismicWaves() {
  const [show, setShow] = useState<'both' | 'P' | 'S'>('both');
  const [t, setT] = useState(0);
  const tRef = useRef(0); const run = useRef(true);
  const { wrap, canvas, size } = useCanvas(0.62, 620);
  const inView = useInView(wrap);

  const rays = useMemo(() => {
    const out: { wave: 'P' | 'S'; segs: Seg3[]; stopped: boolean }[] = [];
    for (let k = -1; k <= 1; k += 2) for (let a = 4; a <= 86; a += 5) {
      const th = (k * a * Math.PI) / 180;
      out.push({ wave: 'P', ...trace(th, 'P') }); out.push({ wave: 'S', ...trace(th, 'S') });
    }
    return out;
  }, []);

  useEffect(() => {
    if (!inView) return;
    let raf = 0, last = performance.now(), ui = 0;
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (run.current) tRef.current = Math.min(5.2, tRef.current + dt * 0.55);
      draw();
      if ((ui += dt) > 0.1) { ui = 0; setT(tRef.current); }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  });

  function draw() {
    const cv = canvas.current; if (!cv) return;
    const ctx = cv.getContext('2d')!; const { w, h, dpr } = size;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
    const R = Math.min(w * 0.36, h * 0.44), cx = w / 2, cy = h / 2 + 6;
    const P = (v: V): V => [cx + v[0] * R, cy + v[1] * R];
    // layers
    const layer = (r: number, c0: string, c1: string) => { const g = ctx.createRadialGradient(cx, cy, r * R * 0.2, cx, cy, r * R); g.addColorStop(0, c0); g.addColorStop(1, c1); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, r * R, 0, Math.PI * 2); ctx.fill(); };
    layer(1, '#8a2a0b', '#5a1a0a'); layer(RC, '#ff9a3d', '#d6331b'); layer(RI, '#fff1b8', '#ffc24a');
    ctx.strokeStyle = '#c9a575'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.stroke();
    const time = tRef.current;
    // shadow zones (after waves have arrived)
    if (time > 2.6) {
      const a = Math.min(1, (time - 2.6) / 0.8);
      const arc = (from: number, to: number, col: string, off: number) => {
        ctx.strokeStyle = col; ctx.globalAlpha = a; ctx.lineWidth = 7;
        for (const s of [1, -1]) { ctx.beginPath(); ctx.arc(cx, cy, R + off, -Math.PI / 2 + s * (from * Math.PI / 180), -Math.PI / 2 + s * (to * Math.PI / 180), s < 0); ctx.stroke(); }
        ctx.globalAlpha = 1;
      };
      if (show !== 'P') arc(103, 180, '#7aa7ff', 14);
      if (show !== 'S') arc(103, 142, '#ff5a5a', 4);
    }
    // rays
    for (const r of rays) {
      if (show !== 'both' && show !== r.wave) continue;
      let remaining = time; ctx.strokeStyle = r.wave === 'P' ? 'rgba(255,214,122,.85)' : 'rgba(122,167,255,.85)'; ctx.lineWidth = 1.4;
      let head: V | null = null;
      ctx.beginPath();
      for (const s of r.segs) {
        const L = len(sub(s.b, s.a)), tt = L / s.v;
        const f = Math.min(1, remaining / tt); const e = add(s.a, mul(sub(s.b, s.a), f));
        const A = P(s.a), B = P(e); ctx.moveTo(A[0], A[1]); ctx.lineTo(B[0], B[1]);
        head = e; remaining -= tt; if (remaining <= 0) break;
      }
      ctx.stroke();
      if (head && remaining <= 0) { const H = P(head); ctx.fillStyle = r.wave === 'P' ? '#ffd27a' : '#7aa7ff'; ctx.beginPath(); ctx.arc(H[0], H[1], 2.2, 0, Math.PI * 2); ctx.fill(); }
      if (head && r.stopped && remaining > 0) { const H = P(head); ctx.fillStyle = '#7aa7ff'; ctx.fillRect(H[0] - 2, H[1] - 2, 4, 4); }
    }
    // epicentre
    const E = P([0, -1]); ctx.fillStyle = '#ff6a1a'; ctx.beginPath(); ctx.arc(E[0], E[1], 6, 0, Math.PI * 2); ctx.fill();
    ctx.font = '500 12px Inter, sans-serif'; ctx.fillStyle = '#eef1f4';
    ctx.fillText('Earthquake focus', E[0] + 10, E[1] - 8);
    ctx.fillStyle = '#eef1f4cc'; ctx.font = '11px "JetBrains Mono", monospace';
    // Labels sit on a dark pill so the wave rays never hide them.
    const tag = (t: string, x: number, y: number) => { const m = ctx.measureText(t).width; ctx.fillStyle = '#0c1017d9'; ctx.fillRect(x - 5, y - 12, m + 10, 17); ctx.fillStyle = '#eef1f4'; ctx.fillText(t, x, y); };
    tag('Mantle (solid)', cx + R * 0.62, cy - R * 0.35);
    tag('Outer core (liquid)', cx - 60, cy - RC * R + 26);
    tag('Inner core', cx - 30, cy + 4);
    if (time > 3) {
      ctx.fillStyle = '#ff8080'; ctx.fillText('P-wave shadow 103°–142°', 10, h - 30);
      ctx.fillStyle = '#9ab9ff'; ctx.fillText('S-wave shadow beyond 103°', 10, h - 12);
    }
  }

  const text = t < 1.2 ? 'P waves (compressional) race ahead. S waves (shear) follow at a little over half the speed.'
    : t < 2.6 ? 'At the core–mantle boundary, S waves stop dead because shear waves cannot travel through liquid. P waves slow down and bend.'
    : 'The result: a ring where no direct P waves arrive, and a whole hemisphere with no S waves. That is how we know the outer core is liquid.';

  return (
    <SimShell kicker="Earthquake Wave Race" title="Seeing inside the Earth with waves"
      controls={<Seg label="Waves" value={show} onChange={setShow} options={[{ id: 'both', label: 'P and S' }, { id: 'P', label: 'P only' }, { id: 'S', label: 'S only' }]} />}
      progress={t / 5.2} progressLabel={`${Math.round((t / 5.2) * 20)} min after the quake`}
      footer={
        <div className="grid gap-4 md:grid-cols-[1fr_auto] md:items-center">
          <div aria-live="polite"><p className="text-sm leading-relaxed">{text}</p><p className="mt-1 text-xs text-slate">Exam tip: Gutenberg found the core–mantle boundary at about 2,900 km depth from these shadow zones. Ray paths are simplified.</p></div>
          <button className="btn btn-magma !px-4 !py-2 text-sm" onClick={() => { tRef.current = 0; run.current = true; }}>Trigger quake</button>
        </div>
      }>
      <div ref={wrap} className="w-full"><canvas ref={canvas} role="img" aria-label={`Cross-section of the Earth showing seismic waves. ${text}`} className="block w-full" style={{ height: size.h }} /></div>
    </SimShell>
  );
}
