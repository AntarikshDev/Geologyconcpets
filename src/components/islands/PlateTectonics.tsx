import { useEffect, useRef, useState } from 'react';
import { SimShell, useCanvas, useInView } from './sim-kit';

type Mode = 'oc' | 'oo' | 'cc' | 'div' | 'tf';

const MODES: { id: Mode; label: string; title: string; example: string; text: (s: number) => string; tip: string }[] = [
  {
    id: 'oc', label: 'Ocean meets continent', title: 'Convergent: oceanic–continental',
    example: 'Andes, Cascades',
    text: (s) => s < 0.25 ? 'The denser oceanic plate starts to bend down under the lighter continent. A deep trench opens at the boundary.'
      : s < 0.6 ? 'The slab sinks into the mantle. At about 100 km depth it releases water, the mantle above it melts, and magma rises.'
      : 'A continental volcanic arc builds up. Earthquakes trace the dipping slab: this inclined band of foci is the Wadati–Benioff zone.',
    tip: 'Exam tip: andesite is the signature volcanic rock of continental arcs.',
  },
  {
    id: 'oo', label: 'Ocean meets ocean', title: 'Convergent: oceanic–oceanic',
    example: 'Japan, Mariana Islands',
    text: (s) => s < 0.3 ? 'The older, colder and denser oceanic plate sinks beneath the younger one.'
      : s < 0.65 ? 'Flux melting above the slab feeds magma into the overriding oceanic plate.'
      : 'A curved chain of volcanic islands rises from the sea: an island arc, with the deepest trenches on Earth beside it.',
    tip: 'Exam tip: the Mariana Trench (about 11 km deep) sits at an ocean–ocean boundary.',
  },
  {
    id: 'cc', label: 'Continent meets continent', title: 'Convergent: continental collision',
    example: 'Himalaya, Alps',
    text: (s) => s < 0.3 ? 'Both plates are too buoyant to subduct far. The ocean between them closes.'
      : s < 0.7 ? 'Crust crumples into folds and stacks along thrust faults. The crust thickens dramatically.'
      : 'A great mountain belt rises, with a deep crustal root below it, like the Himalaya formed as India rammed into Asia.',
    tip: 'Exam tip: isostasy explains the deep root. Thick, light crust floats higher, like an iceberg.',
  },
  {
    id: 'div', label: 'Plates pull apart', title: 'Divergent boundary',
    example: 'Mid-Atlantic Ridge, East African Rift',
    text: (s) => s < 0.3 ? 'The lithosphere stretches and thins. A rift valley drops down between normal faults.'
      : s < 0.65 ? 'Decompression melting: as mantle rises, pressure drops and basaltic magma forms.'
      : 'New oceanic crust forms at the ridge. Each stripe records Earth’s magnetic field when it cooled: sea-floor spreading.',
    tip: 'Exam tip: symmetric magnetic stripes on both sides of the ridge proved sea-floor spreading.',
  },
  {
    id: 'tf', label: 'Plates slide past', title: 'Transform boundary (map view)',
    example: 'San Andreas Fault',
    text: (s) => s < 0.4 ? 'Plates grind sideways. Crust is neither created nor destroyed.'
      : 'Stress builds, then releases suddenly as shallow earthquakes. Roads, rivers and fences get offset across the fault.',
    tip: 'Exam tip: transform faults link offset segments of mid-ocean ridges.',
  },
];

const C = {
  sky0: '#0b1220', sky1: '#132238', water: '#0d4f8a', waterTop: '#1f86c9',
  ocean: '#3b4250', oceanTop: '#596273', cont: '#9b7b55', contTop: '#c9a575', contDark: '#6f5739',
  mantle0: '#4a1408', mantle1: '#8a2a0b', magma: '#ff6a1a', hot: '#ffd27a',
};

export default function PlateTectonics({ compact = false }: { compact?: boolean }) {
  const [mode, setMode] = useState<Mode>('oc');
  const [s, setS] = useState(0);
  const [playing, setPlaying] = useState(false);
  const sRef = useRef(0); const modeRef = useRef<Mode>('oc'); const playRef = useRef(false);
  const quakes = useRef<{ x: number; y: number; t: number }[]>([]);
  const parts = useRef<{ x: number; y: number; vx: number; vy: number; life: number }[]>([]);
  const drag = useRef<{ x: number; s: number } | null>(null);
  const { wrap, canvas, size } = useCanvas(compact ? 0.5 : 0.56);
  const inView = useInView(wrap);

  useEffect(() => { modeRef.current = mode; sRef.current = 0; setS(0); quakes.current = []; parts.current = []; }, [mode]);
  useEffect(() => { playRef.current = playing; }, [playing]);

  useEffect(() => {
    if (!inView) return;
    let raf = 0, last = performance.now(), uiTick = 0;
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (playRef.current) { sRef.current = Math.min(1, sRef.current + dt * 0.09); if (sRef.current >= 1) { playRef.current = false; setPlaying(false); } }
      draw(now / 1000, dt);
      if ((uiTick += dt) > 0.1) { uiTick = 0; setS(sRef.current); }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [inView, size.w, size.h]);

  function draw(t: number, dt: number) {
    const cv = canvas.current; if (!cv) return;
    const ctx = cv.getContext('2d')!; const { w, h, dpr } = size;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const m = modeRef.current, s = sRef.current;
    ctx.clearRect(0, 0, w, h);
    if (m === 'tf') { drawTransform(ctx, w, h, t, s); return; }

    const y0 = h * 0.38;
    // Sky
    const sky = ctx.createLinearGradient(0, 0, 0, y0); sky.addColorStop(0, C.sky0); sky.addColorStop(1, C.sky1);
    ctx.fillStyle = sky; ctx.fillRect(0, 0, w, y0 + 40);
    // Mantle with convection
    const mg = ctx.createLinearGradient(0, y0, 0, h); mg.addColorStop(0, C.mantle0); mg.addColorStop(1, C.mantle1);
    ctx.fillStyle = mg; ctx.fillRect(0, y0 + 20, w, h);
    convection(ctx, w, h, y0, t, m);

    if (m === 'div') drawDivergent(ctx, w, h, y0, t, s);
    else if (m === 'cc') drawCollision(ctx, w, h, y0, t, s);
    else drawSubduction(ctx, w, h, y0, t, s, m === 'oo', dt);

    // Earthquake flashes
    quakes.current = quakes.current.filter((q) => t - q.t < 1.2);
    for (const q of quakes.current) {
      const a = 1 - (t - q.t) / 1.2;
      ctx.strokeStyle = `rgba(255,230,120,${a})`; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(q.x, q.y, 3 + (1 - a) * 18, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = `rgba(255,240,170,${a})`; ctx.beginPath(); ctx.arc(q.x, q.y, 2.5, 0, Math.PI * 2); ctx.fill();
    }
    // Depth scale
    ctx.fillStyle = 'rgba(255,255,255,.45)'; ctx.font = '11px "JetBrains Mono", monospace';
    ctx.fillText('0 km', 8, y0 + 4); ctx.fillText('~100 km', 8, y0 + (h - y0) * 0.45); ctx.fillText('~200 km', 8, h - 10);
  }

  function convection(ctx: CanvasRenderingContext2D, w: number, h: number, y0: number, t: number, m: Mode) {
    ctx.save(); ctx.globalAlpha = 0.28; ctx.strokeStyle = C.hot; ctx.lineWidth = 1.2; ctx.setLineDash([6, 10]);
    const cells = 2, cw = w / cells, top = y0 + 80, bot = h - 18;
    for (let i = 0; i < cells; i++) {
      const cx = cw * i + cw / 2, rx = cw * 0.38, ry = (bot - top) / 2;
      const dir = (m === 'div' ? (i === 0 ? -1 : 1) : (i === 0 ? 1 : -1));
      ctx.lineDashOffset = -t * 30 * dir;
      ctx.beginPath(); ctx.ellipse(cx, top + ry, rx, ry, 0, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.restore();
  }

  function drawSubduction(ctx: CanvasRenderingContext2D, w: number, h: number, y0: number, t: number, s: number, oo: boolean, dt: number) {
    const xb = w * 0.52, th = 26;
    const dip = 0.22 + s * 0.38, L = 40 + s * (h * 0.9);
    const oceanTop = y0 + 34;
    const trench = 10 + s * 26;
    // Water over the ocean side (and both sides for O-O)
    ctx.fillStyle = C.water; ctx.fillRect(0, y0, oo ? w : xb + 10, oceanTop - y0 + trench);
    const wg = ctx.createLinearGradient(0, y0, 0, y0 + 6); wg.addColorStop(0, C.waterTop); wg.addColorStop(1, C.water);
    ctx.fillStyle = wg; ctx.fillRect(0, y0, oo ? w : xb + 10, 6);
    // Subducting slab
    const ex = xb + Math.cos(dip) * L, ey = oceanTop + trench + Math.sin(dip) * L;
    const grad = ctx.createLinearGradient(xb, oceanTop, ex, ey); grad.addColorStop(0, C.ocean); grad.addColorStop(1, '#2a1a1a');
    ctx.fillStyle = grad; ctx.beginPath();
    ctx.moveTo(0, oceanTop); ctx.lineTo(xb - 30, oceanTop); ctx.quadraticCurveTo(xb, oceanTop + trench * 0.4, xb + 8, oceanTop + trench);
    ctx.lineTo(ex, ey); ctx.lineTo(ex - Math.sin(dip) * th, ey + Math.cos(dip) * th);
    ctx.lineTo(xb - 10 - Math.sin(dip) * th, oceanTop + trench + th); ctx.lineTo(0, oceanTop + th); ctx.closePath(); ctx.fill();
    // magnetic stripes / sediment line on slab top
    ctx.strokeStyle = C.oceanTop; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, oceanTop + 1); ctx.lineTo(xb - 30, oceanTop + 1);
    ctx.quadraticCurveTo(xb, oceanTop + trench * 0.4, xb + 8, oceanTop + trench); ctx.lineTo(ex, ey); ctx.stroke();
    // Overriding plate
    const arcX = xb + 70 + s * 50;
    const volH = Math.max(0, (s - 0.35) / 0.65) * (oo ? 70 : 85);
    const top = oo ? oceanTop : y0 - 6;
    ctx.fillStyle = oo ? C.ocean : C.cont; ctx.beginPath();
    ctx.moveTo(xb + 8, oceanTop + trench - 4); ctx.lineTo(xb + 30, top);
    ctx.lineTo(arcX - 45, top); ctx.lineTo(arcX - 8, top - volH); ctx.lineTo(arcX + 8, top - volH); ctx.lineTo(arcX + 45, top);
    ctx.lineTo(w, top); ctx.lineTo(w, top + (oo ? 30 : 60)); ctx.lineTo(xb + 60, top + (oo ? 30 : 60)); ctx.closePath(); ctx.fill();
    ctx.fillStyle = oo ? C.oceanTop : C.contTop; ctx.fillRect(xb + 30, top - 1, arcX - 45 - (xb + 30), 4); ctx.fillRect(arcX + 45, top - 1, w - arcX - 45, 4);
    // Melt zone and conduit
    if (s > 0.3) {
      const a = Math.min(1, (s - 0.3) / 0.3);
      const mx = xb + Math.cos(dip) * Math.min(L, 150), my = oceanTop + trench + Math.sin(dip) * Math.min(L, 150) - 14;
      const rg = ctx.createRadialGradient(mx, my, 2, mx, my, 34); rg.addColorStop(0, `rgba(255,190,90,${0.9 * a})`); rg.addColorStop(1, 'rgba(255,90,20,0)');
      ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(mx, my, 34, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = `rgba(255,120,40,${a})`; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(mx, my);
      ctx.bezierCurveTo(mx + 10, my - 40, arcX - 6, top + 30, arcX, top - volH + 2); ctx.stroke();
    }
    // Eruption particles
    if (s > 0.55) {
      for (let i = 0; i < 2; i++) parts.current.push({ x: arcX, y: top - volH, vx: (Math.random() - 0.5) * 40, vy: -40 - Math.random() * 50, life: 1 });
    }
    parts.current = parts.current.filter((p) => (p.life -= dt * 0.7) > 0);
    for (const p of parts.current) {
      p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 22 * dt;
      ctx.fillStyle = p.life > 0.6 ? `rgba(255,170,60,${p.life})` : `rgba(140,140,150,${p.life * 0.6})`;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.life > 0.6 ? 2 : 4 * (1.2 - p.life), 0, Math.PI * 2); ctx.fill();
    }
    // Earthquakes along the Benioff zone
    if (s > 0.08 && (playRef.current || drag.current) && Math.random() < dt * 4) {
      const d = Math.random() * Math.min(L, h);
      quakes.current.push({ x: xb + Math.cos(dip) * d, y: oceanTop + trench + Math.sin(dip) * d - 4, t: performance.now() / 1000 });
    }
    label(ctx, 'Trench', xb - 18, oceanTop + trench + 16);
    if (volH > 20) label(ctx, oo ? 'Island arc' : 'Volcanic arc', arcX - 30, top - volH - 12);
    label(ctx, oo ? 'Older oceanic plate' : 'Oceanic plate', 16, oceanTop + 18);
    label(ctx, oo ? 'Younger oceanic plate' : 'Continental plate', w - 150, top + 22);
  }

  function drawCollision(ctx: CanvasRenderingContext2D, w: number, h: number, y0: number, t: number, s: number) {
    const cx = w / 2, mh = s * h * 0.34, root = s * h * 0.28, wid = 120 + s * 160;
    const gap = (1 - Math.min(1, s * 2.2)) * 80;
    // remnant ocean
    if (gap > 2) { ctx.fillStyle = C.water; ctx.fillRect(cx - gap / 2, y0, gap, 26); }
    // Mountain belt + root
    ctx.fillStyle = C.cont; ctx.beginPath(); ctx.moveTo(0, y0); ctx.lineTo(cx - gap / 2 - wid / 2, y0);
    const peaks = 9;
    for (let i = 0; i <= peaks; i++) {
      const x = cx - wid / 2 + (wid * i) / peaks, k = Math.sin((i / peaks) * Math.PI);
      const jag = (i % 2 ? 0.75 : 1) * k;
      ctx.lineTo(x, y0 - mh * jag);
    }
    ctx.lineTo(cx + gap / 2 + wid / 2, y0); ctx.lineTo(w, y0); ctx.lineTo(w, y0 + 70);
    ctx.lineTo(cx + wid / 2, y0 + 70); ctx.quadraticCurveTo(cx, y0 + 70 + root * 2, cx - wid / 2, y0 + 70); ctx.lineTo(0, y0 + 70); ctx.closePath(); ctx.fill();
    // Fold layers inside the belt
    ctx.save(); ctx.beginPath(); ctx.rect(0, y0 - mh - 5, w, 70 + mh + root + 10); ctx.clip();
    for (let k = 0; k < 6; k++) {
      ctx.strokeStyle = k % 2 ? C.contTop : C.contDark; ctx.lineWidth = 2; ctx.beginPath();
      for (let x = 0; x <= w; x += 4) {
        const inBelt = Math.max(0, 1 - Math.abs(x - cx) / (wid * 0.7));
        const amp = inBelt * (8 + s * 26), f = 0.02 + s * 0.05;
        const yy = y0 + 12 + k * 10 - inBelt * mh * 0.55 + Math.sin(x * f) * amp;
        x === 0 ? ctx.moveTo(x, yy) : ctx.lineTo(x, yy);
      }
      ctx.stroke();
    }
    ctx.restore();
    // snow caps
    if (s > 0.6) { ctx.fillStyle = 'rgba(240,248,255,.9)'; ctx.beginPath(); ctx.moveTo(cx - 14, y0 - mh * 0.86); ctx.lineTo(cx, y0 - mh); ctx.lineTo(cx + 14, y0 - mh * 0.86); ctx.fill(); }
    if (s > 0.1 && (playRef.current || drag.current) && Math.random() < dt() * 3) quakes.current.push({ x: cx + (Math.random() - 0.5) * wid, y: y0 + Math.random() * 60, t: performance.now() / 1000 });
    label(ctx, 'Indian plate', 16, y0 + 40); label(ctx, 'Eurasian plate', w - 120, y0 + 40);
    if (s > 0.4) label(ctx, 'Fold-thrust mountain belt', cx - 80, y0 - mh - 14);
    if (s > 0.5) label(ctx, 'Crustal root', cx - 36, y0 + 70 + root + 18);
  }

  function drawDivergent(ctx: CanvasRenderingContext2D, w: number, h: number, y0: number, t: number, s: number) {
    const cx = w / 2, g = s * w * 0.42, th = 34;
    const oceanic = s > 0.45;
    if (oceanic) { ctx.fillStyle = C.water; ctx.fillRect(0, y0, w, 30); }
    const top = oceanic ? y0 + 30 : y0;
    // Plume
    const pg = ctx.createRadialGradient(cx, h, 10, cx, top + 30, h * 0.7);
    pg.addColorStop(0, 'rgba(255,200,90,.85)'); pg.addColorStop(0.6, 'rgba(255,90,20,.35)'); pg.addColorStop(1, 'rgba(255,90,20,0)');
    ctx.fillStyle = pg; ctx.beginPath(); ctx.moveTo(cx - 40, h); ctx.quadraticCurveTo(cx - 10 - g * 0.2, top + 60, cx, top + 20); ctx.quadraticCurveTo(cx + 10 + g * 0.2, top + 60, cx + 40, h); ctx.fill();
    // Plates moving apart
    const sideColor = oceanic ? C.ocean : C.cont;
    ctx.fillStyle = sideColor; ctx.fillRect(0, top, cx - g / 2 - 2, th + 10); ctx.fillRect(cx + g / 2 + 2, top, w, th + 10);
    // New crust stripes (symmetric magnetic polarity)
    const stripeW = 14, n = Math.floor(g / 2 / stripeW);
    for (let i = 0; i < n; i++) {
      const pol = (i % 3 === 1) ? '#a9c7e8' : '#2f5f94';
      ctx.fillStyle = pol;
      ctx.fillRect(cx - (i + 1) * stripeW, top + 2, stripeW - 1, th - 4);
      ctx.fillRect(cx + i * stripeW + 1, top + 2, stripeW - 1, th - 4);
    }
    // Rift valley in early stage
    if (!oceanic) {
      const dep = 10 + s * 50;
      ctx.fillStyle = C.contDark; ctx.beginPath(); ctx.moveTo(cx - g / 2 - 30, top); ctx.lineTo(cx - g / 2, top + dep); ctx.lineTo(cx + g / 2, top + dep); ctx.lineTo(cx + g / 2 + 30, top); ctx.fill();
      ctx.strokeStyle = '#2a1e12'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx - g / 2 - 30, top); ctx.lineTo(cx - g / 2 - 10, top + 50); ctx.moveTo(cx + g / 2 + 30, top); ctx.lineTo(cx + g / 2 + 10, top + 50); ctx.stroke();
    } else {
      ctx.fillStyle = C.hot; ctx.fillRect(cx - 2, top - 4, 4, th);
    }
    // arrows
    ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.font = '600 18px Inter, sans-serif';
    ctx.fillText('←', cx - g / 2 - 70, top - 10); ctx.fillText('→', cx + g / 2 + 52, top - 10);
    if (s > 0.1 && (playRef.current || drag.current) && Math.random() < dt() * 2) quakes.current.push({ x: cx + (Math.random() - 0.5) * (g + 20), y: top + 8 + Math.random() * 20, t: performance.now() / 1000 });
    label(ctx, oceanic ? 'Mid-ocean ridge' : 'Rift valley', cx - 44, top - 34);
    if (oceanic) label(ctx, 'Magnetic stripes', cx + g / 2 - 60, top + th + 22);
    label(ctx, 'Decompression melting', cx - 70, h - 18);
  }

  function drawTransform(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, s: number) {
    ctx.fillStyle = '#1a2a1d'; ctx.fillRect(0, 0, w, h);
    const fx = w / 2, off = s * h * 0.45;
    for (let side = 0; side < 2; side++) {
      ctx.save(); ctx.beginPath(); ctx.rect(side ? fx : 0, 0, fx, h); ctx.clip();
      ctx.translate(0, side ? -off / 2 : off / 2);
      ctx.fillStyle = side ? '#2c3d26' : '#33452b'; ctx.fillRect(0, -h, w, h * 3);
      // road and river crossing the fault
      ctx.strokeStyle = '#c9b38a'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(0, h * 0.5); ctx.lineTo(w, h * 0.5); ctx.stroke();
      ctx.strokeStyle = '#ffd27a'; ctx.lineWidth = 1.5; ctx.setLineDash([10, 8]); ctx.beginPath(); ctx.moveTo(0, h * 0.5); ctx.lineTo(w, h * 0.5); ctx.stroke(); ctx.setLineDash([]);
      ctx.strokeStyle = '#2f86c9'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(0, h * 0.22); ctx.bezierCurveTo(w * 0.3, h * 0.12, w * 0.6, h * 0.32, w, h * 0.24); ctx.stroke();
      for (let i = 0; i < 14; i++) { ctx.fillStyle = '#21331d'; ctx.beginPath(); ctx.arc((i * 97) % w, (i * 61) % h + h * 0.6, 10 + (i % 3) * 4, 0, Math.PI * 2); ctx.fill(); }
      ctx.restore();
    }
    ctx.strokeStyle = '#ff6a1a'; ctx.lineWidth = 2; ctx.setLineDash([8, 6]); ctx.beginPath(); ctx.moveTo(fx, 0); ctx.lineTo(fx, h); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.font = '600 22px Inter, sans-serif';
    ctx.fillText('↓', fx - 60, 40); ctx.fillText('↑', fx + 44, 40);
    if (s > 0.05 && (playRef.current || drag.current) && Math.random() < dt() * 3) quakes.current.push({ x: fx, y: Math.random() * h, t: performance.now() / 1000 });
    quakes.current = quakes.current.filter((q) => t - q.t < 1.2);
    for (const q of quakes.current) { const a = 1 - (t - q.t) / 1.2; ctx.strokeStyle = `rgba(255,230,120,${a})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(q.x, q.y, 4 + (1 - a) * 40, 0, Math.PI * 2); ctx.stroke(); }
    label(ctx, 'Transform fault', fx + 10, h - 16); label(ctx, `Offset: ${Math.round(s * 120)} m`, 12, h - 16);
  }

  function dt() { return 1 / 60; }

  function label(ctx: CanvasRenderingContext2D, text: string, x: number, y: number) {
    ctx.font = '500 12px Inter, sans-serif';
    const wv = ctx.measureText(text).width;
    ctx.fillStyle = 'rgba(7,9,13,.6)'; ctx.fillRect(x - 5, y - 13, wv + 10, 18);
    ctx.fillStyle = '#eef1f4'; ctx.fillText(text, x, y);
  }

  const cur = MODES.find((x) => x.id === mode)!;
  const onDown = (e: React.PointerEvent) => { drag.current = { x: e.clientX, s: sRef.current }; (e.target as Element).setPointerCapture?.(e.pointerId); setPlaying(false); };
  const onMove = (e: React.PointerEvent) => {
    if (!drag.current) return;
    const dx = Math.abs(e.clientX - drag.current.x);
    sRef.current = Math.min(1, Math.max(0, drag.current.s + dx / (size.w * 0.9)));
  };
  const onUp = () => { drag.current = null; };

  return (
    <SimShell
      title={cur.title}
      kicker="Plate Tectonics Playground"
      controls={
        <div className="flex flex-wrap gap-2">
          {MODES.map((x) => (
            <button key={x.id} onClick={() => setMode(x.id)} aria-pressed={mode === x.id}
              className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${mode === x.id ? 'border-magma bg-magma/15 text-quartz' : 'border-white/15 text-slate hover:border-white/40'}`}>{x.label}</button>
          ))}
        </div>
      }
      footer={
        <div className="grid gap-4 md:grid-cols-[1fr_auto] md:items-center">
          <div aria-live="polite">
            <p className="text-sm leading-relaxed text-quartz">{cur.text(s)}</p>
            <p className="mt-1 text-xs text-slate">Real example: {cur.example}. {cur.tip}</p>
          </div>
          <div className="flex items-center gap-2">
            <button className="btn btn-magma !px-4 !py-2 text-sm" onClick={() => { if (sRef.current >= 1) sRef.current = 0; setPlaying((p) => !p); }}>{playing ? 'Pause' : s >= 1 ? 'Replay' : 'Run time'}</button>
            <button className="btn btn-ghost !px-4 !py-2 text-sm" onClick={() => { sRef.current = 0; setS(0); setPlaying(false); quakes.current = []; }}>Reset</button>
          </div>
        </div>
      }
      progress={s}
      progressLabel={`${Math.round(s * 50)} million years`}
    >
      <div ref={wrap} className="relative w-full touch-none select-none" onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}>
        <canvas ref={canvas} role="img" aria-label={`${cur.title} simulation. ${cur.text(s)}`} className="block w-full cursor-grab rounded-xl active:cursor-grabbing" style={{ height: size.h }} />
        {s === 0 && <div className="pointer-events-none absolute inset-x-0 bottom-4 text-center text-xs text-quartz/80">Drag across the plates, or press Run time</div>}
      </div>
    </SimShell>
  );
}
