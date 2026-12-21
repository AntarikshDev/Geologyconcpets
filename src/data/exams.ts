export interface ExamTrack {
  slug: string;
  code: string;
  name: string;
  short: string;
  title: string; // SEO title
  description: string; // meta description
  rock: string; // the stratum it is drawn as
  color: string;
  who: string;
  pattern: { label: string; value: string }[];
  stages?: string[];
  syllabus: string[];
  whyUs: string[];
  faqs: { q: string; a: string }[];
}

export const exams: ExamTrack[] = [
  {
    slug: 'iit-jam-geology',
    code: 'GG',
    name: 'IIT-JAM Geology',
    short: 'IIT-JAM',
    title: 'IIT-JAM Geology Coaching (GG) | Online and Live Classes',
    description:
      'IIT-JAM Geology (GG) coaching by IISER Kolkata alumni. Live and recorded classes, test series and PYQ practice. 2026 toppers: AIR 5, 6 and 7.',
    rock: 'Sandstone',
    color: '#E8B04B',
    who: 'B.Sc. students aiming for M.Sc. at the IITs, IISc and IISERs.',
    pattern: [
      { label: 'Duration', value: '3 hours, computer based' },
      { label: 'Questions', value: '60 (MCQ, MSQ and NAT)' },
      { label: 'Marks', value: '100' },
      { label: 'Admission to', value: 'M.Sc. at IITs, IISc, IISERs and more' },
    ],
    syllabus: [
      'The Planet Earth', 'Geomorphology', 'Structural Geology', 'Mineralogy',
      'Petrology', 'Stratigraphy', 'Palaeontology', 'Applied Geology',
    ],
    whyUs: [
      'Concept-first classes that build from scratch, with numericals in every unit',
      'Class tests, sectional tests and full mocks in the JAM pattern',
      'Performance analysis and live doubt sessions',
      'Recorded lectures for students who cannot attend live',
    ],
    faqs: [
      { q: 'Can I prepare for IIT-JAM Geology alongside my B.Sc.?', a: 'Yes. Most of our JAM toppers prepared during their final year. Live classes run in the evening and every class is recorded.' },
      { q: 'Is there a free demo class?', a: 'Yes. Every new student can attend a 5-day free demo of live classes before enrolling.' },
      { q: 'Do you cover numerical problems?', a: 'Yes. Each unit has dedicated numerical practice, especially for structural geology, mineralogy and geophysics-style questions.' },
    ],
  },
  {
    slug: 'gate-geology',
    code: 'GG',
    name: 'GATE Geology and Geophysics',
    short: 'GATE',
    title: 'GATE Geology Coaching (GG) | Live Classes and Test Series',
    description:
      'GATE Geology and Geophysics (GG) coaching with live classes, recorded lectures and exam-pattern test series. Toppers with GATE AIR 12, 14 and 22.',
    rock: 'Limestone',
    color: '#9FB7C9',
    who: 'Final-year M.Sc. and B.Tech students targeting PSUs, BARC, PhD and M.Tech.',
    pattern: [
      { label: 'Duration', value: '3 hours, computer based' },
      { label: 'Questions', value: '65, including General Aptitude' },
      { label: 'Marks', value: '100' },
      { label: 'Papers', value: 'Common section, then Geology or Geophysics' },
    ],
    syllabus: [
      'Earth and Planetary System', 'Geomorphology and Remote Sensing', 'Structural Geology',
      'Mineralogy and Crystallography', 'Igneous, Sedimentary and Metamorphic Petrology',
      'Stratigraphy and Palaeontology', 'Economic and Engineering Geology', 'Hydrogeology',
      'Geophysics basics',
    ],
    whyUs: [
      'Interactive classroom built for numerical solving',
      'GATE test series that toppers say matches the real paper',
      'Doubt-clearing that does not stop at class time',
      'Combined GATE, NET and UPSC preparation paths',
    ],
    faqs: [
      { q: 'Can I prepare for GATE and CSIR-NET together?', a: 'Yes. Our GATE/NET program covers the shared syllabus once and adds exam-specific practice for each.' },
      { q: 'Is GATE useful for BARC and PSUs?', a: 'Yes. GATE scores are used by several organisations, including BARC OCES for geology graduates.' },
    ],
  },
  {
    slug: 'csir-net-earth-science',
    code: 'Earth Sciences',
    name: 'CSIR-NET Earth Sciences',
    short: 'CSIR-NET',
    title: 'CSIR-NET Earth Science Coaching | JRF and Lectureship',
    description:
      'CSIR-NET Earth, Atmospheric, Ocean and Planetary Sciences coaching for JRF and lectureship. Toppers include NET AIR 1 (faculty), AIR 2, 4 and 9.',
    rock: 'Shale',
    color: '#7D8B6A',
    who: 'M.Sc. students and graduates targeting JRF, PhD and lectureship.',
    pattern: [
      { label: 'Duration', value: '3 hours, computer based' },
      { label: 'Sections', value: 'Part A, Part B and Part C' },
      { label: 'Marks', value: '200' },
      { label: 'Outcome', value: 'JRF, Assistant Professor eligibility, PhD' },
    ],
    syllabus: [
      'Earth and the Solar System', 'Earth Materials, Surface Features and Processes',
      'Interior of the Earth, Deformation and Tectonics', 'Oceans and Atmosphere',
      'Environmental Earth Sciences', 'Geology core for Part C', 'General Aptitude',
    ],
    whyUs: [
      'Taught by faculty with NET AIR 1 and NET AIR 3',
      'Subject-wise question sets and full mocks in the Part A, B, C format',
      'Strategy for choosing and attempting Part C questions',
    ],
    faqs: [
      { q: 'Do you cover Part A general aptitude?', a: 'Yes, with regular practice sets alongside the Earth Science units.' },
    ],
  },
  {
    slug: 'upsc-cgse-geologist',
    code: 'CGSE',
    name: 'UPSC Combined Geo-Scientist Exam',
    short: 'UPSC CGSE',
    title: 'UPSC CGSE Coaching | Geologist and Hydrogeologist (GSI, CGWB)',
    description:
      'UPSC Combined Geo-Scientist (CGSE) coaching for Geologist (GSI) and Hydrogeologist (CGWB). AIR 2 in 2024 and 2025, 14 selections in CGSE 2025.',
    rock: 'Granite',
    color: '#D98C7A',
    who: 'Geology graduates aiming for Group A posts at GSI and CGWB.',
    pattern: [
      { label: 'Stage 1', value: 'Preliminary exam, objective' },
      { label: 'Stage 2', value: 'Main exam, descriptive papers' },
      { label: 'Stage 3', value: 'Personality test (interview)' },
      { label: 'Posts', value: 'Geologist, Hydrogeologist, Geophysicist, Chemist' },
    ],
    stages: ['Prelims', 'Mains', 'Interview'],
    syllabus: [
      'Physical Geology and Remote Sensing', 'Structural Geology', 'Mineralogy',
      'Igneous and Metamorphic Petrology', 'Sedimentology', 'Palaeontology and Stratigraphy',
      'Indian Geology', 'Economic Geology', 'Engineering and Environmental Geology',
      'Hydrogeology (for Hydrogeologist)',
    ],
    whyUs: [
      'AIR 2 two years running (Sukanya A., 2024 and 2025)',
      'Prelims test series, mains answer writing and interview guidance',
      'Indian geology taught with maps of every craton and basin',
      'Separate Hydrogeologist track',
    ],
    faqs: [
      { q: 'Do you prepare students for the CGSE interview?', a: 'Yes. Selected students get mock interviews and personal guidance from faculty and past toppers.' },
      { q: 'Is there a separate course for Hydrogeologist?', a: 'Yes. The Hydrogeologist track adds hydrogeology depth on top of the core geology program.' },
    ],
  },
  {
    slug: 'barc-oces-geology',
    code: 'OCES',
    name: 'BARC OCES Geology',
    short: 'BARC OCES',
    title: 'BARC OCES Geology Preparation | GATE and Interview',
    description:
      'Prepare for BARC OCES (Geology) with GATE-level concepts, test series and interview guidance. 2025 selection: Gaurav Joshi.',
    rock: 'Basalt',
    color: '#5B6470',
    who: 'M.Sc. geology students targeting BARC through OCES.',
    pattern: [
      { label: 'Route', value: 'Online exam or GATE score' },
      { label: 'Then', value: 'Technical interview' },
      { label: 'Outcome', value: 'Scientific Officer training at BARC' },
    ],
    syllabus: ['GATE Geology syllabus', 'Applied and economic geology', 'Interview preparation'],
    whyUs: [
      'Same strong GATE foundation that produced GATE AIR 14 in 2025',
      'One-to-one mock analysis and interview mentoring',
    ],
    faqs: [
      { q: 'Is BARC OCES covered in the GATE course?', a: 'Yes. The GATE course covers the technical syllabus; OCES students also get interview guidance.' },
    ],
  },
];
