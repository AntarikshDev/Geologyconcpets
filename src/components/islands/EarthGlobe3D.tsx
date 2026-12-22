import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

// Student pins (approximate cities students have joined from) and base camp in Pune.
const PINS: [number, number][] = [
  [28.6, 77.2], [26.9, 80.9], [25.6, 85.1], [22.6, 88.4], [23.3, 85.3], [20.3, 85.8], [26.1, 91.7], [30.3, 78.0],
  [31.1, 77.2], [32.7, 74.9], [26.9, 75.8], [23.0, 72.6], [21.2, 81.6], [23.3, 77.4], [19.1, 72.9], [17.4, 78.5],
  [13.0, 77.6], [13.1, 80.3], [10.0, 76.3], [8.5, 76.9], [15.5, 73.8], [21.1, 79.1], [25.3, 83.0], [27.2, 88.6],
  [24.8, 93.9], [11.0, 76.9], [16.5, 80.6], [22.3, 70.8], [29.9, 73.9], [12.3, 76.6],
];
const BASE: [number, number] = [18.52, 73.86];

function toVec(lat: number, lon: number, r = 1) {
  const p = (90 - lat) * Math.PI / 180, t = (lon + 180) * Math.PI / 180;
  return new THREE.Vector3(-r * Math.sin(p) * Math.cos(t), r * Math.cos(p), r * Math.sin(p) * Math.sin(t));
}

declare global { interface Window { __descent?: number } }

function Globe({ dots }: { dots: number[] }) {
  const group = useRef<THREE.Group>(null!);
  const core = useRef<THREE.Mesh>(null!);
  const shell = useRef<THREE.MeshBasicMaterial>(null!);
  const pinRefs = useRef<THREE.Mesh[]>([]);
  const { pointer, camera } = useThree();

  const landGeo = useMemo(() => {
    const n = dots.length / 2, pos = new Float32Array(n * 3), col = new Float32Array(n * 3);
    const sky = new THREE.Color('#00a0f4'), oli = new THREE.Color('#00c048'), c = new THREE.Color();
    for (let i = 0; i < n; i++) {
      const v = toVec(dots[i * 2], dots[i * 2 + 1], 1.001);
      pos.set([v.x, v.y, v.z], i * 3);
      c.copy(sky).lerp(oli, (1 - (dots[i * 2] + 60) / 140) * 0.9 + Math.random() * 0.1);
      col.set([c.r, c.g, c.b], i * 3);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    return g;
  }, [dots]);

  const atmosphere = useMemo(() => new THREE.ShaderMaterial({
    transparent: true, side: THREE.BackSide, blending: THREE.AdditiveBlending, depthWrite: false,
    uniforms: { c: { value: new THREE.Color('#2fb6ff') } },
    vertexShader: 'varying vec3 vN; void main(){ vN = normalize(normalMatrix*normal); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
    fragmentShader: 'uniform vec3 c; varying vec3 vN; void main(){ float i = pow(0.72 - dot(vN, vec3(0,0,1.0)), 3.0); gl_FragColor = vec4(c, 1.0) * i; }',
  }), []);

  const magma = useMemo(() => new THREE.ShaderMaterial({
    uniforms: { t: { value: 0 } },
    vertexShader: 'varying vec3 vP; varying vec3 vN; void main(){ vP = position; vN = normalize(normalMatrix*normal); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
    fragmentShader: `uniform float t; varying vec3 vP; varying vec3 vN;
      float h(vec3 p){ return fract(sin(dot(p, vec3(12.9898,78.233,37.719)))*43758.5453); }
      float n(vec3 p){ vec3 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f);
        return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),
                   mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z); }
      void main(){ float v = n(vP*3.0 + t*0.25) * 0.6 + n(vP*7.0 - t*0.4) * 0.4;
        vec3 col = mix(vec3(0.55,0.06,0.02), vec3(1.0,0.55,0.1), v); col = mix(col, vec3(1.0,0.9,0.5), smoothstep(0.75,1.0,v));
        float rim = pow(1.0 - abs(dot(vN, vec3(0,0,1))), 2.0);
        gl_FragColor = vec4(col * (0.6 + rim), 1.0); }`,
  }), []);

  const pinPositions = useMemo(() => PINS.map(([a, b]) => toVec(a, b, 1.012)), []);
  const basePos = useMemo(() => toVec(BASE[0], BASE[1], 1.015), []);
  // Rotation that faces India toward the camera.
  const indiaYaw = useMemo(() => { const v = toVec(22, 79); return Math.atan2(v.x, v.z); }, []);

  useFrame((state, dt) => {
    const d = Math.min(1, Math.max(0, window.__descent ?? 0));
    const t = state.clock.elapsedTime;
    magma.uniforms.t.value = t;
    const g = group.current;
    const targetYaw = -indiaYaw + Math.sin(t * 0.12) * 0.35 + pointer.x * 0.25;
    g.rotation.y += (targetYaw - g.rotation.y) * Math.min(1, dt * 1.5);
    g.rotation.x += ((0.32 + pointer.y * -0.12) - g.rotation.x) * Math.min(1, dt * 1.5);
    // Descent: camera dives toward the surface and the crust fades to reveal the core.
    const camZ = THREE.MathUtils.lerp(3.6, 1.35, d);
    camera.position.z += (camZ - camera.position.z) * Math.min(1, dt * 4);
    const s = 0.62 + d * 0.38;
    core.current.scale.setScalar(s);
    shell.current.opacity = 0.94 * (1 - d * 0.7);
    pinRefs.current.forEach((m, i) => { if (m) { const k = 1 + 0.35 * Math.sin(t * 3 + i); m.scale.setScalar(k); } });
  });

  return (
    <group ref={group}>
      <mesh ref={core}><sphereGeometry args={[0.6, 64, 64]} /><primitive object={magma} attach="material" /></mesh>
      <mesh><sphereGeometry args={[0.985, 64, 64]} /><meshBasicMaterial ref={shell} color="#05070b" transparent opacity={0.94} /></mesh>
      <points geometry={landGeo}><pointsMaterial size={0.012} vertexColors sizeAttenuation transparent opacity={0.95} /></points>
      {pinPositions.map((p, i) => (
        <mesh key={i} position={p} ref={(m) => { if (m) pinRefs.current[i] = m; }}>
          <sphereGeometry args={[0.0065, 10, 10]} /><meshBasicMaterial color="#ff8a3d" />
        </mesh>
      ))}
      <mesh position={basePos}><sphereGeometry args={[0.013, 16, 16]} /><meshBasicMaterial color="#ffd27a" /></mesh>
      <mesh scale={1.18}><sphereGeometry args={[1, 64, 64]} /><primitive object={atmosphere} attach="material" /></mesh>
    </group>
  );
}

export default function EarthGlobe3D({ dots }: { dots: number[] }) {
  // Stop drawing frames once the hero has scrolled away, so the rest of the page stays smooth.
  const host = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(true);
  useEffect(() => {
    const el = host.current; if (!el) return;
    const io = new IntersectionObserver(([e]) => setOn(e.isIntersecting));
    io.observe(el);
    const vis = () => setOn(!document.hidden);
    document.addEventListener('visibilitychange', vis);
    return () => { io.disconnect(); document.removeEventListener('visibilitychange', vis); };
  }, []);
  return (
    <div ref={host} className="h-full w-full">
      <Canvas frameloop={on ? 'always' : 'never'} dpr={[1, 1.5]} camera={{ position: [0, 0, 3.6], fov: 42 }} gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }} onCreated={({ gl }) => gl.setClearColor(0x000000, 0)}>
        <Globe dots={dots} />
      </Canvas>
    </div>
  );
}
