import { useMemo, useState } from 'react';
import { SimShell } from './sim-kit';

interface Mineral { name: string; color: string; clues: [string, string][] }
const MINERALS: Mineral[] = [
  { name: 'Quartz', color: '#e9eef5', clues: [['Lustre', 'Vitreous (glassy)'], ['Hardness', '7, scratches glass'], ['Cleavage', 'None, conchoidal fracture'], ['Streak', 'White'], ['Special', 'Six-sided prisms, SG 2.65, most common mineral in sandstone']] },
  { name: 'Orthoclase', color: '#f2b8a0', clues: [['Lustre', 'Vitreous'], ['Hardness', '6'], ['Cleavage', 'Two directions at 90°'], ['Streak', 'White'], ['Special', 'Pink to white, Carlsbad twins, key mineral of granite']] },
  { name: 'Calcite', color: '#f5f1e3', clues: [['Lustre', 'Vitreous'], ['Hardness', '3, scratched by a copper coin'], ['Cleavage', 'Three directions, not at 90° (rhombohedral)'], ['Streak', 'White'], ['Special', 'Fizzes in dilute HCl, strong double refraction']] },
  { name: 'Galena', color: '#8f96a0', clues: [['Lustre', 'Metallic'], ['Hardness', '2.5'], ['Cleavage', 'Perfect cubic, three at 90°'], ['Streak', 'Lead-grey'], ['Special', 'Very heavy (SG about 7.5), main ore of lead']] },
  { name: 'Pyrite', color: '#d4b85a', clues: [['Lustre', 'Metallic'], ['Hardness', '6 to 6.5'], ['Cleavage', 'Indistinct'], ['Streak', 'Greenish-black'], ['Special', 'Brass-yellow striated cubes, "fool’s gold"']] },
  { name: 'Hematite', color: '#7a2e22', clues: [['Lustre', 'Metallic to earthy'], ['Hardness', '5.5 to 6.5'], ['Cleavage', 'None'], ['Streak', 'Reddish-brown'], ['Special', 'Main iron ore of India’s banded iron formations']] },
  { name: 'Magnetite', color: '#2a2d33', clues: [['Lustre', 'Metallic'], ['Hardness', '5.5 to 6.5'], ['Cleavage', 'None'], ['Streak', 'Black'], ['Special', 'Strongly attracted to a magnet']] },
  { name: 'Muscovite', color: '#d9d2b8', clues: [['Lustre', 'Pearly to vitreous'], ['Hardness', '2 to 2.5'], ['Cleavage', 'One perfect basal cleavage, peels into sheets'], ['Streak', 'White'], ['Special', 'Clear, flexible, elastic flakes']] },
  { name: 'Gypsum', color: '#f4f0e8', clues: [['Lustre', 'Vitreous to pearly'], ['Hardness', '2, scratched by a fingernail'], ['Cleavage', 'One perfect'], ['Streak', 'White'], ['Special', 'Evaporite mineral, used in plaster and cement']] },
  { name: 'Fluorite', color: '#8e6bbf', clues: [['Lustre', 'Vitreous'], ['Hardness', '4'], ['Cleavage', 'Octahedral, four directions'], ['Streak', 'White'], ['Special', 'Purple or green cubes, often glows under UV']] },
  { name: 'Talc', color: '#cfe0d2', clues: [['Lustre', 'Pearly to greasy'], ['Hardness', '1, softest on the Mohs scale'], ['Cleavage', 'One perfect'], ['Streak', 'White'], ['Special', 'Soapy feel']] },
  { name: 'Garnet', color: '#9b2335', clues: [['Lustre', 'Vitreous'], ['Hardness', '6.5 to 7.5'], ['Cleavage', 'None'], ['Streak', 'White'], ['Special', 'Dodecahedral crystals, isotropic under crossed polars, index mineral in schists']] },
  { name: 'Olivine', color: '#7b8b2c', clues: [['Lustre', 'Vitreous'], ['Hardness', '6.5 to 7'], ['Cleavage', 'Poor'], ['Streak', 'White'], ['Special', 'Olive-green granular grains in basalt and peridotite']] },
  { name: 'Halite', color: '#f0f4f7', clues: [['Lustre', 'Vitreous'], ['Hardness', '2.5'], ['Cleavage', 'Perfect cubic'], ['Streak', 'White'], ['Special', 'Salty taste, dissolves in water']] },
];

function shuffle<T>(a: T[], seed: number) { const r = [...a]; let s = seed; for (let i = r.length - 1; i > 0; i--) { s = (s * 9301 + 49297) % 233280; const j = Math.floor((s / 233280) * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; }

export default function MineralDetective() {
  const [seed, setSeed] = useState(() => Math.floor(Math.random() * 1e6));
  const rounds = useMemo(() => shuffle(MINERALS, seed).slice(0, 5), [seed]);
  const [round, setRound] = useState(0);
  const [shown, setShown] = useState(1);
  const [score, setScore] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const done = round >= rounds.length;
  const m = rounds[Math.min(round, rounds.length - 1)];
  const options = useMemo(() => shuffle([m.name, ...shuffle(MINERALS.filter((x) => x.name !== m.name), seed + round).slice(0, 3).map((x) => x.name)], seed * 7 + round), [m, seed, round]);

  const pick = (name: string) => {
    if (picked) return; setPicked(name); setShown(5);
    if (name === m.name) setScore((s) => s + (6 - Math.min(5, shownRef())));
  };
  const shownRef = () => shown;
  const next = () => { setRound((r) => r + 1); setShown(1); setPicked(null); };
  const restart = () => { setSeed(Math.floor(Math.random() * 1e6)); setRound(0); setShown(1); setScore(0); setPicked(null); };

  if (done) {
    const rank = score >= 20 ? 'Chief Mineralogist' : score >= 14 ? 'Field Geologist' : score >= 8 ? 'Rockhound' : 'Pebble Collector';
    return (
      <SimShell kicker="Mineral Detective" title={`Case closed: ${score} / 25`}>
        <div className="p-8 text-center">
          <p className="display text-4xl grad-text">{rank}</p>
          <p className="mx-auto mt-3 max-w-md text-sm text-slate">Fewer clues means more points. Mineral identification shows up in every JAM, GATE and CGSE paper.</p>
          <div className="mt-6 flex justify-center gap-3"><button className="btn btn-magma" onClick={restart}>Play again</button><a className="btn btn-ghost" href="/daily-quiz/">Try today's quiz</a></div>
        </div>
      </SimShell>
    );
  }

  return (
    <SimShell kicker={`Mineral Detective · Case ${round + 1} of ${rounds.length}`} title="Which mineral is this?" progress={round / rounds.length} progressLabel={`Score ${score}`}>
      <div className="grid gap-6 p-5 md:grid-cols-[180px_1fr]">
        <div className="flex flex-col items-center justify-center">
          <svg viewBox="0 0 120 120" className="h-36 w-36" aria-hidden="true">
            <defs><radialGradient id="md-g" cx="35%" cy="30%"><stop offset="0" stopColor="#fff" stopOpacity=".7" /><stop offset=".4" stopColor={picked ? m.color : '#3a4454'} /><stop offset="1" stopColor="#0c1017" /></radialGradient></defs>
            <polygon points="60,6 108,34 104,90 60,114 16,92 12,34" fill="url(#md-g)" stroke="#ffffff30" style={{ transition: 'all .6s' }} />
            {!picked && <text x="60" y="70" textAnchor="middle" fontSize="40" fill="#eef1f4aa">?</text>}
          </svg>
          <p className="mt-2 font-mono text-xs text-slate">Worth {6 - shown} pts</p>
        </div>
        <div>
          <ul className="space-y-2">
            {m.clues.slice(0, shown).map(([k, v]) => (
              <li key={k} className="flex gap-3 rounded-lg border border-white/10 bg-white/[.03] px-3 py-2 text-sm" style={{ animation: 'settle .4s ease-out' }}>
                <span className="w-20 shrink-0 font-mono text-xs uppercase tracking-wider text-slate">{k}</span><span>{v}</span>
              </li>
            ))}
          </ul>
          {!picked && shown < 5 && <button className="mt-3 text-sm text-sky hover:underline" onClick={() => setShown((s) => s + 1)}>Reveal another clue</button>}
          <div className="mt-4 grid grid-cols-2 gap-2">
            {options.map((o) => {
              const state = !picked ? '' : o === m.name ? 'border-olivine bg-olivine/15' : o === picked ? 'border-magma-deep bg-magma-deep/15' : 'opacity-50';
              return <button key={o} onClick={() => pick(o)} className={`rounded-xl border border-white/15 px-4 py-3 text-left text-sm font-medium transition hover:border-white/40 ${state}`}>{o}</button>;
            })}
          </div>
          {picked && (
            <div className="mt-4 flex items-center justify-between gap-3" aria-live="polite">
              <p className="text-sm">{picked === m.name ? 'Correct. ' : `It was ${m.name}. `}<span className="text-slate">{m.clues[4][1]}.</span></p>
              <button className="btn btn-magma !px-4 !py-2 text-sm" onClick={next}>{round + 1 < rounds.length ? 'Next case' : 'See result'}</button>
            </div>
          )}
        </div>
      </div>
    </SimShell>
  );
}
