export type Exam = 'UPSC CGSE' | 'IIT-JAM' | 'GATE' | 'CSIR-NET' | 'BARC OCES';
export interface Result { name: string; rank: number; exam: Exam; year: number; post?: string; }

export const results: Result[] = [
  // IIT-JAM 2026
  { name: 'Om Kumar', rank: 5, exam: 'IIT-JAM', year: 2026 },
  { name: 'Ranjan Raj', rank: 6, exam: 'IIT-JAM', year: 2026 },
  { name: 'Ansh Kashyap', rank: 7, exam: 'IIT-JAM', year: 2026 },
  { name: 'Aniket', rank: 71, exam: 'IIT-JAM', year: 2026 },
  { name: 'Astha Yadav', rank: 83, exam: 'IIT-JAM', year: 2026 },
  { name: 'R. Rathi', rank: 93, exam: 'IIT-JAM', year: 2026 },
  { name: 'Ashutosh Singh T.', rank: 102, exam: 'IIT-JAM', year: 2026 },
  { name: 'Shreya Devaire', rank: 111, exam: 'IIT-JAM', year: 2026 },
  // UPSC CGSE 2025
  { name: 'Sukanya A.', rank: 2, exam: 'UPSC CGSE', year: 2025, post: 'Hydrogeologist' },
  { name: 'Gopinatha N.', rank: 3, exam: 'UPSC CGSE', year: 2025, post: 'Geologist' },
  { name: 'Induja S.', rank: 7, exam: 'UPSC CGSE', year: 2025, post: 'Hydrogeologist' },
  { name: 'Nivedita D.', rank: 12, exam: 'UPSC CGSE', year: 2025, post: 'Hydrogeologist' },
  { name: 'Shraddha V.', rank: 13, exam: 'UPSC CGSE', year: 2025, post: 'Hydrogeologist' },
  { name: 'Amrish S.', rank: 15, exam: 'UPSC CGSE', year: 2025, post: 'Hydrogeologist' },
  { name: 'Nidhi S.', rank: 15, exam: 'UPSC CGSE', year: 2025, post: 'Geologist' },
  { name: 'Shubham P.', rank: 18, exam: 'UPSC CGSE', year: 2025, post: 'Hydrogeologist' },
  { name: 'Deepanshi', rank: 18, exam: 'UPSC CGSE', year: 2025, post: 'Geologist' },
  { name: 'Priya P.', rank: 19, exam: 'UPSC CGSE', year: 2025, post: 'Hydrogeologist' },
  { name: 'Azka A.', rank: 20, exam: 'UPSC CGSE', year: 2025, post: 'Hydrogeologist' },
  { name: 'Ashutosh A.', rank: 24, exam: 'UPSC CGSE', year: 2025, post: 'Hydrogeologist' },
  { name: 'Shubham W.', rank: 28, exam: 'UPSC CGSE', year: 2025, post: 'Hydrogeologist' },
  { name: 'Sandhya T.', rank: 29, exam: 'UPSC CGSE', year: 2025, post: 'Hydrogeologist' },
  { name: 'Gaurav Joshi', rank: 14, exam: 'GATE', year: 2025 },
  { name: 'Gaurav Joshi', rank: 13, exam: 'CSIR-NET', year: 2025 },
  // UPSC CGSE 2024
  { name: 'Sukanya A.', rank: 2, exam: 'UPSC CGSE', year: 2024, post: 'Geologist' },
  { name: 'Vijay K. Rathaur', rank: 4, exam: 'UPSC CGSE', year: 2024 },
  { name: 'Deepshikha Dutta', rank: 8, exam: 'UPSC CGSE', year: 2024 },
  { name: 'Abhishek Kumar', rank: 9, exam: 'UPSC CGSE', year: 2024 },
  { name: 'Akshat Srivastava', rank: 15, exam: 'UPSC CGSE', year: 2024 },
  { name: 'Abhishek Maurya', rank: 29, exam: 'UPSC CGSE', year: 2024 },
  { name: 'Pragati Gautam', rank: 37, exam: 'UPSC CGSE', year: 2024 },
  // UPSC CGSE 2023
  { name: 'Swayambhu Tripathi', rank: 3, exam: 'UPSC CGSE', year: 2023 },
  { name: 'Swaroop Panda', rank: 41, exam: 'UPSC CGSE', year: 2023 },
  { name: 'Niharika Sharma', rank: 89, exam: 'UPSC CGSE', year: 2023 },
  { name: 'Archana Das', rank: 108, exam: 'UPSC CGSE', year: 2023 },
  { name: 'Srikanth Singireddy', rank: 113, exam: 'UPSC CGSE', year: 2023 },
  { name: 'Shashikant', rank: 118, exam: 'UPSC CGSE', year: 2023 },
  { name: 'Sujata Pandey', rank: 146, exam: 'UPSC CGSE', year: 2023 },
  { name: 'Avinash Upadhyay', rank: 150, exam: 'UPSC CGSE', year: 2023 },
  { name: 'Khushboo Kaushal', rank: 170, exam: 'UPSC CGSE', year: 2023 },
  // 2022
  { name: 'Sumit Singha', rank: 6, exam: 'IIT-JAM', year: 2022 },
  { name: 'Sudipta Sarkar', rank: 11, exam: 'IIT-JAM', year: 2022 },
  { name: 'Aditya Iswar Pani', rank: 46, exam: 'IIT-JAM', year: 2022 },
  { name: 'Harshita Singh', rank: 9, exam: 'CSIR-NET', year: 2022 },
  { name: 'Harshita Singh', rank: 22, exam: 'GATE', year: 2022 },
  { name: 'Ayushi Kochar', rank: 17, exam: 'CSIR-NET', year: 2022 },
  { name: 'Mukesh Goswami', rank: 34, exam: 'GATE', year: 2022 },
  { name: 'Azka Azmi', rank: 47, exam: 'CSIR-NET', year: 2022 },
  { name: 'Mamun Ali', rank: 52, exam: 'CSIR-NET', year: 2022 },
  { name: 'Aishwarya M', rank: 54, exam: 'CSIR-NET', year: 2022 },
  // 2021 (NET 2020, GATE 2021)
  { name: 'Bhanu Priya', rank: 2, exam: 'CSIR-NET', year: 2021 },
  { name: 'Diptaghnya Banerjee', rank: 4, exam: 'CSIR-NET', year: 2021 },
  { name: 'Diptaghnya Banerjee', rank: 12, exam: 'GATE', year: 2021 },
  { name: 'Prasoon Shukla', rank: 12, exam: 'CSIR-NET', year: 2021 },
  { name: 'Samyak Pradhan', rank: 14, exam: 'CSIR-NET', year: 2021 },
  { name: 'Sy. Hashimi Raga', rank: 29, exam: 'CSIR-NET', year: 2021 },
  { name: 'Divyadeep Harbola', rank: 37, exam: 'CSIR-NET', year: 2021 },
  { name: 'Bhanu Priya', rank: 38, exam: 'GATE', year: 2021 },
  { name: 'Shibasish M.', rank: 45, exam: 'CSIR-NET', year: 2021 },
  { name: 'Abinash Swain', rank: 53, exam: 'CSIR-NET', year: 2021 },
  { name: 'Shivangi', rank: 59, exam: 'CSIR-NET', year: 2021 },
  { name: 'Gouravi S. Y.', rank: 93, exam: 'CSIR-NET', year: 2021 },
  { name: 'Amit Narayan', rank: 99, exam: 'CSIR-NET', year: 2021 },
];

export const years = [...new Set(results.map((r) => r.year))].sort((a, b) => b - a);
export const top10Count = results.filter((r) => r.rank <= 10).length;

export const testimonials = [
  { name: 'Gaurav Joshi', tag: 'BARC OCES 2025 · GATE AIR 14 · CSIR-NET AIR 13', quote: 'Harsh Sir’s guidance went far beyond teaching. He analysed every GATE and CSIR-NET mock with me and gave feedback I could act on. I was never more than a message away from help.' },
  { name: 'Bhanu Priya', tag: 'NET AIR 2 · GATE AIR 38', quote: 'The best thing about Geology Concepts is that every doubt got cleared, patiently. The test series covered a huge range of topics and the solutions were explained really well.' },
  { name: 'Divyadeep Harbola', tag: 'NET AIR 37 · GATE AIR 51', quote: 'Harsh Sir takes you from basic to advanced in every subject, from palaeontology to geophysics. He taught me to read the image instead of memorising long theory.' },
  { name: 'Samyak Pradhan', tag: 'NET AIR 14', quote: 'Finding high-quality practice questions was always my struggle. Subject-wise question sets and full mocks fixed that.' },
  { name: 'Hrisikesh Kumar Singh', tag: 'NET 2019 AIR 7 · GATE 2020 AIR 40', quote: 'Teaching method and test series were excellent, with focus on what matters for the exam. Competing in the test series prepared me for exam pressure.' },
  { name: 'UPSC CGSE 2025 selection', tag: 'Handwritten note', quote: 'The test series had the same type of questions as the exam, always within the syllabus. Every rupee of the subscription was worth it.' },
];
