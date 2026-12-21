export interface Question {
  id: string;
  topic: string;
  q: string;
  options: string[];
  answer: number; // index into options
  why: string;
}

// Original practice questions in the style of JAM, GATE, NET and CGSE.
// To be replaced by the LMS question bank when an API is available.
export const questions: Question[] = [
  { id: 'min-01', topic: 'Mineralogy', q: 'Which mineral has a hardness of 7 on the Mohs scale?', options: ['Orthoclase', 'Quartz', 'Topaz', 'Apatite'], answer: 1, why: 'Mohs scale: talc 1, gypsum 2, calcite 3, fluorite 4, apatite 5, orthoclase 6, quartz 7, topaz 8, corundum 9, diamond 10.' },
  { id: 'min-02', topic: 'Mineralogy', q: 'Olivine belongs to which silicate structure group?', options: ['Inosilicate', 'Phyllosilicate', 'Nesosilicate', 'Tectosilicate'], answer: 2, why: 'Olivine is built of isolated SiO₄ tetrahedra linked by Mg and Fe, which makes it a nesosilicate (orthosilicate).' },
  { id: 'min-03', topic: 'Mineralogy', q: 'Two sets of cleavage meeting at nearly 56° and 124° is characteristic of', options: ['Pyroxene', 'Amphibole', 'Mica', 'Feldspar'], answer: 1, why: 'Amphiboles (double-chain silicates) show 56°/124° cleavage. Pyroxenes (single chain) show about 87°/93°.' },
  { id: 'min-04', topic: 'Crystallography', q: 'How many crystal systems are there?', options: ['5', '6', '7', '14'], answer: 2, why: 'There are 7 crystal systems. The 14 is the number of Bravais lattices.' },
  { id: 'opt-01', topic: 'Optical Mineralogy', q: 'A mineral that stays dark on full rotation under crossed polars is most likely', options: ['Isotropic', 'Uniaxial', 'Biaxial', 'Pleochroic'], answer: 0, why: 'Isotropic minerals (cubic system, e.g. garnet) do not split light, so they remain extinct under crossed polars in every position.' },
  { id: 'ign-01', topic: 'Igneous Petrology', q: 'In Bowen’s discontinuous series, which mineral crystallises first?', options: ['Biotite', 'Pyroxene', 'Olivine', 'Amphibole'], answer: 2, why: 'The discontinuous branch runs olivine, pyroxene, amphibole, biotite as the melt cools.' },
  { id: 'ign-02', topic: 'Igneous Petrology', q: 'A coarse-grained intrusive rock with about 50% plagioclase and 50% pyroxene is', options: ['Basalt', 'Gabbro', 'Diorite', 'Granite'], answer: 1, why: 'Gabbro is the coarse plutonic equivalent of basalt, dominated by calcic plagioclase and pyroxene.' },
  { id: 'ign-03', topic: 'Igneous Petrology', q: 'The Deccan Traps are mainly made of', options: ['Rhyolite', 'Andesite', 'Tholeiitic basalt', 'Komatiite'], answer: 2, why: 'The Deccan Traps are a continental flood basalt province, dominantly tholeiitic basalt, erupted around the K–Pg boundary.' },
  { id: 'met-01', topic: 'Metamorphic Petrology', q: 'The index mineral that marks the highest grade in the Barrovian sequence is', options: ['Chlorite', 'Garnet', 'Staurolite', 'Sillimanite'], answer: 3, why: 'Barrovian zones: chlorite, biotite, garnet, staurolite, kyanite, sillimanite.' },
  { id: 'met-02', topic: 'Metamorphic Petrology', q: 'Blueschist facies indicates', options: ['High T, low P', 'High P, low T', 'High P, high T', 'Low P, low T'], answer: 1, why: 'Blueschist (glaucophane) forms at high pressure and low temperature, typical of subduction zones.' },
  { id: 'sed-01', topic: 'Sedimentology', q: 'A sandstone with more than 25% feldspar is called', options: ['Quartz arenite', 'Arkose', 'Greywacke', 'Litharenite'], answer: 1, why: 'Arkose is feldspar-rich sandstone, usually from rapid erosion of granitic source rocks.' },
  { id: 'sed-02', topic: 'Sedimentology', q: 'Herringbone cross-bedding indicates', options: ['Wind-blown dunes', 'Tidal currents reversing direction', 'Turbidity currents', 'Glacial outwash'], answer: 1, why: 'Opposite-dipping foresets in alternate sets record bidirectional (tidal) currents.' },
  { id: 'sed-03', topic: 'Sedimentology', q: 'The Bouma sequence is diagnostic of', options: ['Turbidites', 'Evaporites', 'Aeolian sands', 'Tillites'], answer: 0, why: 'The Bouma sequence (Ta to Te) describes the fining-upward deposit of a waning turbidity current.' },
  { id: 'str-01', topic: 'Structural Geology', q: 'In Anderson’s theory, a normal fault forms when the vertical stress is', options: ['σ₁ (maximum)', 'σ₂ (intermediate)', 'σ₃ (minimum)', 'Zero'], answer: 0, why: 'Normal faults: σ₁ vertical. Thrust faults: σ₃ vertical. Strike-slip faults: σ₂ vertical.' },
  { id: 'str-02', topic: 'Structural Geology', q: 'A fold whose limbs dip away from the core, with older rocks in the core, is', options: ['Syncline', 'Anticline', 'Monocline', 'Synform only'], answer: 1, why: 'An anticline has older rocks in its core. Without age data you can only call it an antiform.' },
  { id: 'str-03', topic: 'Structural Geology', q: 'An erosional hole in a thrust sheet exposing the younger rocks below is a', options: ['Klippe', 'Window (fenster)', 'Duplex', 'Horse'], answer: 1, why: 'A window exposes the footwall through the eroded thrust sheet. A klippe is an isolated outlier of the thrust sheet itself.' },
  { id: 'str-04', topic: 'Structural Geology', q: 'In a Flinn diagram, points that plot above the k = 1 line represent', options: ['Oblate (flattening) strain', 'Prolate (constrictional) strain', 'Plane strain', 'No strain'], answer: 1, why: 'k > 1 is the constrictional, cigar-shaped (prolate) field. k < 1 is flattening (oblate).' },
  { id: 'pal-01', topic: 'Palaeontology', q: 'Graptolites are most useful for zoning rocks of which era?', options: ['Precambrian', 'Lower Palaeozoic', 'Mesozoic', 'Cenozoic'], answer: 1, why: 'Graptolites evolved fast and spread widely in the Ordovician and Silurian, making them classic Lower Palaeozoic zone fossils.' },
  { id: 'pal-02', topic: 'Palaeontology', q: 'Foraminifera tests are commonly made of', options: ['Silica', 'Calcium carbonate', 'Chitin only', 'Calcium phosphate'], answer: 1, why: 'Most foraminifera build calcareous tests; some are agglutinated. Radiolaria and diatoms are siliceous.' },
  { id: 'ind-01', topic: 'Indian Geology', q: 'The Dharwar Craton is famous for its', options: ['Gondwana coal', 'Archaean greenstone belts', 'Siwalik molasse', 'Deccan basalts'], answer: 1, why: 'The Dharwar Craton hosts Archaean greenstone belts such as Kolar and Hutti, important for gold.' },
  { id: 'ind-02', topic: 'Indian Geology', q: 'Most of India’s coal comes from rocks of the', options: ['Vindhyan Supergroup', 'Gondwana Supergroup', 'Cuddapah Supergroup', 'Siwalik Group'], answer: 1, why: 'Permian Gondwana basins such as Damodar, Son and Mahanadi hold most of India’s coal.' },
  { id: 'ind-03', topic: 'Indian Geology', q: 'The Cuddapah Basin lies on which craton?', options: ['Singhbhum', 'Bastar', 'Eastern Dharwar', 'Bundelkhand'], answer: 2, why: 'The crescent-shaped Proterozoic Cuddapah Basin sits on the Eastern Dharwar Craton in Andhra Pradesh.' },
  { id: 'geo-01', topic: 'Geophysics', q: 'Which seismic waves cannot travel through the outer core?', options: ['P waves', 'S waves', 'Rayleigh waves', 'All body waves'], answer: 1, why: 'S waves need a rigid medium. The liquid outer core stops them and creates the S-wave shadow zone beyond about 103°.' },
  { id: 'geo-02', topic: 'Geophysics', q: 'The boundary between the crust and the mantle is the', options: ['Gutenberg discontinuity', 'Lehmann discontinuity', 'Mohorovičić discontinuity', 'Conrad discontinuity'], answer: 2, why: 'The Moho separates crust from mantle. Gutenberg is the core–mantle boundary, Lehmann the inner–outer core boundary.' },
  { id: 'hyd-01', topic: 'Hydrogeology', q: 'Darcy’s law states that flow rate through a porous medium is proportional to', options: ['Porosity', 'Hydraulic gradient', 'Grain size only', 'Depth'], answer: 1, why: 'Q = K·A·(dh/dl). Discharge is proportional to the hydraulic gradient and hydraulic conductivity.' },
  { id: 'hyd-02', topic: 'Hydrogeology', q: 'An aquifer bounded above and below by impermeable layers is', options: ['Unconfined', 'Perched', 'Confined', 'Leaky'], answer: 2, why: 'A confined (artesian) aquifer is sealed between aquicludes, so its water is under pressure.' },
  { id: 'gm-01', topic: 'Geomorphology', q: 'A drainage pattern radiating outwards from a central high is', options: ['Dendritic', 'Trellis', 'Radial', 'Annular'], answer: 2, why: 'Radial drainage forms around volcanoes and domes. Annular drainage follows rings around a dome.' },
  { id: 'gm-02', topic: 'Geomorphology', q: 'Which landform is formed by glacial deposition?', options: ['Cirque', 'Arete', 'Drumlin', 'Horn'], answer: 2, why: 'Drumlins are streamlined hills of till. Cirques, aretes and horns are erosional.' },
  { id: 'eco-01', topic: 'Economic Geology', q: 'Chromite deposits are typically associated with', options: ['Granites', 'Ultramafic rocks', 'Limestones', 'Pegmatites'], answer: 1, why: 'Chromite forms by magmatic segregation in ultramafic rocks, like the Sukinda deposit in Odisha.' },
  { id: 'rs-01', topic: 'Remote Sensing', q: 'Healthy vegetation reflects most strongly in the', options: ['Blue band', 'Red band', 'Near-infrared band', 'Thermal band'], answer: 2, why: 'Leaf cell structure reflects strongly in near-infrared, which is why NDVI uses NIR and red.' },
];

export const mohsBadges = [
  { day: 1, name: 'Talc' }, { day: 2, name: 'Gypsum' }, { day: 3, name: 'Calcite' },
  { day: 5, name: 'Fluorite' }, { day: 7, name: 'Apatite' }, { day: 14, name: 'Orthoclase' },
  { day: 21, name: 'Quartz' }, { day: 30, name: 'Topaz' }, { day: 60, name: 'Corundum' },
  { day: 100, name: 'Diamond' },
];
