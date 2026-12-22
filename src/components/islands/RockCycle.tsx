import { useState } from 'react';
import { SimShell } from './sim-kit';

type Node = 'magma' | 'igneous' | 'sediment' | 'sedimentary' | 'metamorphic';
const POS: Record<Node, [number, number]> = {
  magma: [400, 330], igneous: [170, 220], sediment: [260, 70], sedimentary: [540, 70], metamorphic: [630, 220],
};
const LABEL: Record<Node, string> = { magma: 'Magma', igneous: 'Igneous rock', sediment: 'Sediment', sedimentary: 'Sedimentary rock', metamorphic: 'Metamorphic rock' };
const EXAMPLES: Record<Node, string> = {
  magma: 'Molten rock below the surface, 700–1,300 °C',
  igneous: 'Granite, basalt, gabbro, rhyolite',
  sediment: 'Sand, silt, clay, gravel, shell fragments',
  sedimentary: 'Sandstone, shale, limestone, conglomerate',
  metamorphic: 'Slate, schist, gneiss, marble, quartzite',
};
const MOVES: Record<Node, { to: Node; process: string; note: string }[]> = {
  magma: [{ to: 'igneous', process: 'Cool and crystallise', note: 'Slow cooling underground gives coarse crystals (plutonic). Fast cooling at the surface gives fine grains or glass (volcanic).' }],
  igneous: [
    { to: 'sediment', process: 'Weather and erode', note: 'Feldspar weathers to clay, quartz survives as sand. Rivers, wind and ice carry the grains away.' },
    { to: 'metamorphic', process: 'Heat and pressure', note: 'Without melting, minerals recrystallise. Granite becomes gneiss.' },
    { to: 'magma', process: 'Melt', note: 'Deep burial or a hot plume melts the rock again.' },
  ],
  sediment: [{ to: 'sedimentary', process: 'Bury, compact and cement', note: 'Lithification: water is squeezed out and minerals like calcite or silica glue grains together.' }],
  sedimentary: [
    { to: 'sediment', process: 'Uplift and erode', note: 'Mountain building lifts old sediments back to the surface to be eroded again.' },
    { to: 'metamorphic', process: 'Heat and pressure', note: 'Shale becomes slate, then schist. Limestone becomes marble. Sandstone becomes quartzite.' },
  ],
  metamorphic: [
    { to: 'magma', process: 'Melt', note: 'At very high temperature, partial melting produces migmatite and then magma.' },
    { to: 'sediment', process: 'Uplift and erode', note: 'Even the hardest gneiss is eventually exposed and broken down.' },
  ],
};

function Texture({ n }: { n: Node }) {
  const id = `tx-${n}`;
  return (
    <svg viewBox="0 0 120 120" className="h-20 w-20 shrink-0 rounded-xl border border-white/15" aria-hidden="true">
      <defs><clipPath id={id}><rect width="120" height="120" rx="12" /></clipPath></defs>
      <g clipPath={`url(#${id})`}>
        {n === 'magma' && <><rect width="120" height="120" fill="#d6331b" />{Array.from({ length: 14 }, (_, i) => <circle key={i} cx={(i * 37) % 120} cy={(i * 53) % 120} r={6 + (i % 4) * 3} fill="#ffb347" opacity=".7"><animate attributeName="cy" values={`${(i * 53) % 120};${((i * 53) % 120) - 12};${(i * 53) % 120}`} dur={`${2 + (i % 3)}s`} repeatCount="indefinite" /></circle>)}</>}
        {n === 'igneous' && <><rect width="120" height="120" fill="#d8d0c8" />{Array.from({ length: 40 }, (_, i) => <rect key={i} x={(i * 29) % 120} y={(i * 47) % 120} width={8 + (i % 5) * 3} height={6 + (i % 3) * 4} transform={`rotate(${i * 37} ${(i * 29) % 120} ${(i * 47) % 120})`} fill={['#f2b8a0', '#222', '#f5f5f0', '#8a8a8a'][i % 4]} />)}</>}
        {n === 'sediment' && <><rect width="120" height="120" fill="#c9a575" />{Array.from({ length: 90 }, (_, i) => <circle key={i} cx={(i * 13.7) % 120} cy={(i * 29.3) % 120} r={1 + (i % 4)} fill={['#e8d2a6', '#8a6a48', '#f5ead0', '#6f5739'][i % 4]} />)}</>}
        {n === 'sedimentary' && <>{Array.from({ length: 8 }, (_, i) => <rect key={i} y={i * 15} width="120" height="15" fill={['#c9a575', '#b98a5e', '#d9c08f', '#8a6a48'][i % 4]} />)}{Array.from({ length: 30 }, (_, i) => <circle key={i} cx={(i * 17) % 120} cy={(i * 41) % 120} r="1.5" fill="#00000030" />)}</>}
        {n === 'metamorphic' && <><rect width="120" height="120" fill="#5e6670" />{Array.from({ length: 12 }, (_, i) => <path key={i} d={`M-10 ${i * 11} Q30 ${i * 11 - 8} 60 ${i * 11} T130 ${i * 11}`} stroke={i % 2 ? '#e6e1d8' : '#2c3644'} strokeWidth={i % 2 ? 3 : 4} fill="none" />)}{Array.from({ length: 6 }, (_, i) => <circle key={i} cx={(i * 41) % 110 + 5} cy={(i * 23) % 110 + 5} r="4" fill="#9b2335" />)}</>}
      </g>
    </svg>
  );
}

export default function RockCycle() {
  const [at, setAt] = useState<Node>('magma');
  const [trail, setTrail] = useState<Node[]>(['magma']);
  const [note, setNote] = useState('Start with molten magma. Choose a process to send your rock on its journey.');
  const [anim, setAnim] = useState<{ from: Node; to: Node; k: number } | null>(null);

  const go = (m: { to: Node; note: string }) => {
    const from = at; setAnim({ from, to: m.to, k: Date.now() });
    setTimeout(() => { setAt(m.to); setTrail((t) => [...t.slice(-7), m.to]); setNote(m.note); setAnim(null); }, 650);
  };

  const edges: [Node, Node][] = [['magma', 'igneous'], ['igneous', 'sediment'], ['sediment', 'sedimentary'], ['sedimentary', 'metamorphic'], ['metamorphic', 'magma'], ['igneous', 'metamorphic'], ['sedimentary', 'sediment'], ['igneous', 'magma'], ['metamorphic', 'sediment']];
  const [ax, ay] = POS[at];

  return (
    <SimShell kicker="Rock Cycle Sandbox" title={`Your rock is now: ${LABEL[at]}`}
      footer={
        <div className="grid gap-5 md:grid-cols-[auto_1fr] md:items-start">
          <div className="flex items-center gap-4"><Texture n={at} /><div><p className="text-sm font-semibold">{LABEL[at]}</p><p className="mt-1 max-w-[16rem] text-xs text-slate">{EXAMPLES[at]}</p></div></div>
          <div>
            <p className="text-sm leading-relaxed" aria-live="polite">{note}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {MOVES[at].map((m) => <button key={m.process} disabled={!!anim} onClick={() => go(m)} className="btn btn-ghost !px-4 !py-2 text-sm disabled:opacity-50">{m.process} → {LABEL[m.to]}</button>)}
            </div>
            <p className="mt-3 font-mono text-xs text-slate">Journey: {trail.map((n) => LABEL[n]).join(' → ')}</p>
          </div>
        </div>
      }>
      <svg viewBox="0 0 800 400" className="block h-auto w-full" role="img" aria-label={`Rock cycle diagram. Current stage: ${LABEL[at]}`}>
        <defs>
          <radialGradient id="rc-bg" cx="50%" cy="80%" r="70%"><stop offset="0" stopColor="#3a1208" /><stop offset="1" stopColor="#0c1017" /></radialGradient>
          <marker id="rc-ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#9aa6b4" /></marker>
        </defs>
        <rect width="800" height="400" fill="url(#rc-bg)" />
        {edges.map(([a, b], i) => {
          const [x1, y1] = POS[a], [x2, y2] = POS[b];
          const mx = (x1 + x2) / 2 + (y2 - y1) * 0.12, my = (y1 + y2) / 2 - (x2 - x1) * 0.12;
          const active = MOVES[at].some((m) => m.to === b) && a === at;
          return <path key={i} d={`M${x1} ${y1} Q${mx} ${my} ${x2} ${y2}`} fill="none" stroke={active ? '#ff6a1a' : '#9aa6b455'} strokeWidth={active ? 2.5 : 1.3} markerEnd="url(#rc-ar)" strokeDasharray={active ? '0' : '5 6'} style={{ transition: 'stroke .3s' }} />;
        })}
        {(Object.keys(POS) as Node[]).map((n) => {
          const [x, y] = POS[n]; const on = n === at;
          return (
            <g key={n}>
              <circle cx={x} cy={y} r={on ? 46 : 38} fill={n === 'magma' ? '#d6331b' : '#141a24'} stroke={on ? '#ffd27a' : '#ffffff30'} strokeWidth={on ? 3 : 1.5} style={{ transition: 'all .3s' }} />
              <text x={x} y={y + 4} textAnchor="middle" fill="#eef1f4" fontSize="13" fontWeight="600">{LABEL[n].replace(' rock', '')}</text>
            </g>
          );
        })}
        {anim ? (
          <circle key={anim.k} r="9" fill="#ffd27a">
            <animate attributeName="cx" from={POS[anim.from][0]} to={POS[anim.to][0]} dur=".65s" fill="freeze" />
            <animate attributeName="cy" from={POS[anim.from][1]} to={POS[anim.to][1]} dur=".65s" fill="freeze" />
          </circle>
        ) : <circle cx={ax} cy={ay - 52} r="6" fill="#ffd27a"><animate attributeName="cy" values={`${ay - 52};${ay - 58};${ay - 52}`} dur="1.4s" repeatCount="indefinite" /></circle>}
      </svg>
    </SimShell>
  );
}
