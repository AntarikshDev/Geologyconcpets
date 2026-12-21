import { lazy, Suspense, useEffect, useState } from 'react';

const EarthGlobe3D = lazy(() => import('./EarthGlobe3D'));

// Loads the 3D globe only on capable devices. Phones and low-memory devices get a light CSS globe instead.
export default function EarthHero() {
  const [mode, setMode] = useState<'pending' | '3d' | 'lite'>('pending');
  const [dots, setDots] = useState<number[] | null>(null);
  useEffect(() => {
    const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
    let gl = false;
    try { const c = document.createElement('canvas'); gl = !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { gl = false; }
    const lite = !gl || matchMedia('(max-width: 767px)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches || (nav.deviceMemory ?? 8) < 4 || nav.connection?.saveData;
    setMode(lite ? 'lite' : '3d');
    if (!lite) import('@/data/land-dots.json').then((m) => setDots(m.default as number[]));
  }, []);

  if (mode === 'lite') return (
    <div className="absolute inset-0 grid place-items-center" aria-hidden="true">
      <div className="relative aspect-square w-[78%] max-w-[560px] rounded-full" style={{ background: 'radial-gradient(circle at 50% 55%, #ffd27a 0%, #ff6a1a 14%, #7a1a08 30%, #0b1220 52%, #07090d 70%)', boxShadow: '0 0 90px #00a0f455, inset 0 0 60px #00a0f466' }}>
        <div className="absolute inset-0 rounded-full opacity-60" style={{ background: 'repeating-radial-gradient(circle at 50% 55%, transparent 0 14px, #ffffff08 14px 15px)' }} />
      </div>
    </div>
  );
  return (
    <div className="absolute inset-0 transition-opacity duration-1000" style={{ opacity: dots ? 1 : 0 }} aria-hidden="true">
      {dots && <Suspense fallback={null}><EarthGlobe3D dots={dots} /></Suspense>}
    </div>
  );
}
