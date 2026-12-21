export const labs = [
  { slug: 'plate-tectonics', title: 'Plate Tectonics Playground', kind: 'Simulation', topic: 'Plate boundaries and the Wilson cycle', exams: 'JAM, GATE, NET',
    description: 'Drag tectonic plates together, apart or sideways and watch trenches, volcanic arcs, mountain belts, rift valleys and transform faults form.' },
  { slug: 'fold-and-fault', title: 'Fold and Fault Lab', kind: 'Simulation', topic: 'Structural geology', exams: 'GATE, UPSC CGSE',
    description: 'Squeeze or stretch a block of rock layers. Ductile rock folds; brittle rock breaks into thrusts, horsts and grabens. Anderson\u2019s theory, live.' },
  { slug: 'earthquake-waves', title: 'Earthquake Wave Race', kind: 'Simulation', topic: 'Seismology and Earth\u2019s interior', exams: 'JAM, GATE, NET',
    description: 'Trigger an earthquake and watch P and S waves cross the Earth, bend at the core, and leave the shadow zones that prove the outer core is liquid.' },
  { slug: 'rock-cycle', title: 'Rock Cycle Sandbox', kind: 'Simulation', topic: 'Petrology and the rock cycle', exams: 'JAM',
    description: 'Send a rock on a journey through melting, cooling, weathering, burial and metamorphism, and watch its texture change at each step.' },
  { slug: 'mineral-detective', title: 'Mineral Detective', kind: 'Game', topic: 'Mineral identification', exams: 'All exams',
    description: 'Clues arrive one by one: lustre, hardness, cleavage, streak. Name the mineral in as few clues as you can. Five cases per round.' },
] as const;
export type LabSlug = (typeof labs)[number]['slug'];
