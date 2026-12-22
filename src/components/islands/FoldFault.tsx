import { useMemo, useState } from 'react';
import { SimShell, Seg } from './sim-kit';

type Stress = 'compression' | 'extension';
type Behaviour = 'ductile' | 'brittle';

const W = 800, H = 380, TOP = 110, N = 7, TH = 30;
const COLORS = ['#c9a575', '#8a6a48', '#d9c08f', '#6f7f5f', '#b98a5e', '#5e6670', '#a3765a', '#3b2f3a'];
const NAMES = ['Sandstone', 'Shale', 'Limestone', 'Siltstone', 'Sandstone', 'Shale', 'Conglomerate'];

function poly(points: [number, number][]) { return points.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ') + 'Z'; }

function foldedLayers(strain: number) {
  const short = 1 - 0.32 * strain, w = W * short, x0 = (W - w) / 2, thick = 1 + 0.45 * strain;
  const amp = strain * 62, k = (Math.PI * 2 * 1.5) / w;
  const yAt = (i: number, x: number) => TOP - (thick - 1) * N * TH * 0.5 + i * TH * thick + amp * Math.cos((x - x0) * k) * (1 - i * 0.04);
  return Array.from({ length: N }, (_, i) => {
    const top: [number, number][] = [], bot: [number, number][] = [];
    for (let x = x0; x <= x0 + w + 0.1; x += 8) { top.push([x, yAt(i, x)]); bot.unshift([x, yAt(i + 1, x)]); }
    return poly([...top, ...bot]);
  });
}

function boudinLayers(strain: number) {
  const thin = 1 - 0.35 * strain;
  const out: { d: string; i: number }[] = [];
  for (let i = 0; i < N; i++) {
    const y = TOP + 20 + i * TH * thin;
    if (i === 3) {
      // competent layer necks into boudins
      const segs = 6, gap = strain * 34, sw = (W - gap * (segs - 1)) / segs;
      for (let j = 0; j < segs; j++) {
        const x = j * (sw + gap), pinch = strain * 10;
        out.push({ i, d: `M${x} ${y + pinch}Q${x + sw / 2} ${y - 4} ${x + sw} ${y + pinch}L${x + sw} ${y + TH * thin - pinch}Q${x + sw / 2} ${y + TH * thin + 4} ${x} ${y + TH * thin - pinch}Z` });
      }
    } else {
      out.push({ i, d: poly([[0, y], [W, y], [W, y + TH * thin], [0, y + TH * thin]]) });
    }
  }
  return out;
}

export default function FoldFault() {
  const [stress, setStress] = useState<Stress>('compression');
  const [beh, setBeh] = useState<Behaviour>('ductile');
  const [strain, setStrain] = useState(0.55);

  const info = useMemo(() => {
    if (stress === 'compression' && beh === 'ductile') {
      const t = strain < 0.2 ? 'gentle' : strain < 0.45 ? 'open' : strain < 0.7 ? 'close' : strain < 0.9 ? 'tight' : 'isoclinal';
      return { title: 'Folding', text: `Deep, hot rock bends instead of breaking. Layers shorten and thicken into a ${t} fold train. Arches are anticlines, troughs are synclines.`, tip: 'Exam tip: interlimb angle classifies folds as gentle, open, close, tight or isoclinal (Fleuty).' };
    }
    if (stress === 'compression') return { title: 'Thrust faulting', text: 'Cold, shallow rock breaks. The hanging wall is pushed up a gently dipping fault and older rocks stack on younger ones.', tip: 'Anderson: thrust faults form when σ₁ is horizontal and σ₃ is vertical. Typical dip about 30°.' };
    if (beh === 'brittle') return { title: 'Normal faulting: horst and graben', text: 'Under tension the crust breaks along steep faults. The central block drops to form a graben, flanked by uplifted horsts.', tip: 'Anderson: normal faults form when σ₁ is vertical. Typical dip about 60°. Example: Narmada–Son lineament grabens.' };
    return { title: 'Boudinage', text: 'A strong layer stretched inside weaker rock necks and breaks into sausage-shaped boudins while the soft layers flow around it.', tip: 'Exam tip: boudins record layer-parallel extension and help find the stretching direction.' };
  }, [stress, beh, strain]);

  const arrows = stress === 'compression' ? ['→', '←'] : ['←', '→'];

  let body: React.ReactNode;
  if (stress === 'compression' && beh === 'ductile') {
    body = foldedLayers(strain).map((d, i) => <path key={i} d={d} fill={COLORS[i]} stroke="#00000040" strokeWidth="1" />);
  } else if (stress === 'extension' && beh === 'ductile') {
    body = boudinLayers(strain).map((l, k) => <path key={k} d={l.d} fill={COLORS[l.i]} stroke="#00000040" strokeWidth="1" />);
  } else if (stress === 'compression') {
    // Thrust: the fault dips to the left, so the left block is the hanging wall. Reverse slip moves it up-dip (up and right).
    const fx = 520, slip = strain * 120, dip = Math.PI / 6;
    const ux = Math.cos(dip) * slip, uy = Math.sin(dip) * slip;
    const line = (yy: number) => fx - (yy - TOP) / Math.tan(dip);
    const hw = `M-10 -10 L${line(-10)} -10 L${line(H + 10)} ${H + 10} L-10 ${H + 10}Z`;
    const fw = `M${line(-10)} -10 L${W + 10} -10 L${W + 10} ${H + 10} L${line(H + 10)} ${H + 10}Z`;
    const layers = Array.from({ length: N + 1 }, (_, i) => i === N ? poly([[-300, TOP + N * TH], [W + 300, TOP + N * TH], [W + 300, H + 200], [-300, H + 200]]) : poly([[-300, TOP + i * TH], [W + 300, TOP + i * TH], [W + 300, TOP + (i + 1) * TH], [-300, TOP + (i + 1) * TH]]));
    body = (
      <>
        <defs><clipPath id="ff-hw"><path d={hw} /></clipPath><clipPath id="ff-fw"><path d={fw} /></clipPath></defs>
        <g clipPath="url(#ff-fw)">{layers.map((d, i) => <path key={i} d={d} fill={COLORS[i]} stroke="#00000040" />)}</g>
        <g clipPath="url(#ff-hw)"><g transform={`translate(${ux} ${-uy})`}>{layers.map((d, i) => <path key={i} d={d} fill={COLORS[i]} stroke="#00000040" />)}</g></g>
        <line x1={line(TOP - uy - 20)} y1={TOP - uy - 20} x2={line(H)} y2={H} stroke="#ff6a1a" strokeWidth="2.5" strokeDasharray="8 5" />
        {strain > 0.25 && <><text x={line(TOP) - 150} y={TOP - uy - 12} fill="#eef1f4" fontSize="13">Hanging wall</text><text x={line(TOP) + 40} y={TOP - 12} fill="#eef1f4" fontSize="13">Footwall</text></>}
      </>
    );
  } else {
    // Horst and graben: two normal faults dipping toward the centre; central block drops.
    const drop = strain * 70, a = 300, b = 500, lean = 50;
    const left = `M0 0 L${a} 0 L${a + lean} ${H} L0 ${H}Z`, mid = `M${a} 0 L${b} 0 L${b - lean} ${H} L${a + lean} ${H}Z`, right = `M${b} 0 L${W} 0 L${W} ${H} L${b - lean} ${H}Z`;
    const layers = Array.from({ length: N + 1 }, (_, i) => i === N ? poly([[-50, TOP + N * TH], [W + 50, TOP + N * TH], [W + 50, H + 200], [-50, H + 200]]) : poly([[-50, TOP + i * TH], [W + 50, TOP + i * TH], [W + 50, TOP + (i + 1) * TH], [-50, TOP + (i + 1) * TH]]));
    body = (
      <>
        <defs><clipPath id="hg-l"><path d={left} /></clipPath><clipPath id="hg-m"><path d={mid} /></clipPath><clipPath id="hg-r"><path d={right} /></clipPath></defs>
        <g clipPath="url(#hg-l)" transform={`translate(${-strain * 18} 0)`}>{layers.map((d, i) => <path key={i} d={d} fill={COLORS[i]} stroke="#00000040" />)}</g>
        <g clipPath="url(#hg-m)" transform={`translate(0 ${drop})`}>{layers.map((d, i) => <path key={i} d={d} fill={COLORS[i]} stroke="#00000040" />)}</g>
        <g clipPath="url(#hg-r)" transform={`translate(${strain * 18} 0)`}>{layers.map((d, i) => <path key={i} d={d} fill={COLORS[i]} stroke="#00000040" />)}</g>
        <line x1={a} y1={TOP} x2={a + lean} y2={H} stroke="#ff6a1a" strokeWidth="2.5" strokeDasharray="8 5" />
        <line x1={b} y1={TOP} x2={b - lean} y2={H} stroke="#ff6a1a" strokeWidth="2.5" strokeDasharray="8 5" />
        {strain > 0.3 && <><text x={120} y={TOP - 14} fill="#eef1f4" fontSize="13">Horst</text><text x={W / 2 - 22} y={TOP + drop - 14} fill="#eef1f4" fontSize="13">Graben</text><text x={W - 170} y={TOP - 14} fill="#eef1f4" fontSize="13">Horst</text></>}
      </>
    );
  }

  return (
    <SimShell
      kicker="Fold and Fault Lab"
      title={info.title}
      controls={
        <div className="flex flex-col items-end gap-2">
          <Seg label="Stress" value={stress} onChange={setStress} options={[{ id: 'compression', label: 'Squeeze' }, { id: 'extension', label: 'Pull apart' }]} />
          <Seg label="Rock behaviour" value={beh} onChange={setBeh} options={[{ id: 'ductile', label: 'Deep and hot (ductile)' }, { id: 'brittle', label: 'Shallow and cold (brittle)' }]} />
        </div>
      }
      footer={
        <div className="grid gap-4 md:grid-cols-[1fr_260px] md:items-center">
          <div aria-live="polite"><p className="text-sm leading-relaxed">{info.text}</p><p className="mt-1 text-xs text-slate">{info.tip}</p></div>
          <label className="block text-xs text-slate">Strain: {Math.round(strain * 100)}%
            <input type="range" min={0} max={1} step={0.01} value={strain} onChange={(e) => setStrain(+e.target.value)} className="mt-2 w-full accent-[#ff6a1a]" />
          </label>
        </div>
      }
    >
      <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" role="img" aria-label={`${info.title}: ${info.text}`}>
        <defs><linearGradient id="ff-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0b1220" /><stop offset="1" stopColor="#16263d" /></linearGradient></defs>
        <rect width={W} height={H} fill="url(#ff-sky)" />
        {body}
        <g fill="#ffd27a" fontSize="34" fontWeight="700">
          <text x={14} y={TOP + 120}>{arrows[0]}</text>
          <text x={W - 44} y={TOP + 120}>{arrows[1]}</text>
        </g>
        <g fontSize="11" fill="#eef1f4" fontFamily="JetBrains Mono, monospace">
          <rect x={W - 130} y={14} width={118} height={56} rx={8} fill="#0c1017e6" stroke="#ffffff22" />
          {NAMES.slice(0, 3).map((n, i) => <text key={i} x={W - 120} y={30 + i * 16}><tspan fill={COLORS[i]}>{'■'} </tspan>{n}</text>)}
        </g>
      </svg>
    </SimShell>
  );
}
