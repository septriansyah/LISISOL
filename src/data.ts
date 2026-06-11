import { Student } from "./utils";

export interface SampleDataset {
  name: string;
  description: string;
  keys: string[];
  options: string[];
  passingScore: number;
  students: Student[];
}

export const SAMPLE_DATASETS: SampleDataset[] = [
  {
    name: "Ujian Kimia Dasar Organik (SMA)",
    description: "Kumpulan data ujian nyata kelas XI dengan sebaran nilai normal, terdapat soal sulit dan distraktor berfungsi baik.",
    options: ["A", "B", "C", "D", "E"],
    passingScore: 70,
    keys: ["A", "C", "B", "E", "D", "A", "C", "B", "E", "D"],
    students: [
      { id: "s1", nama: "Aditya Pratama", jawaban: ["A", "C", "B", "E", "D", "A", "C", "B", "E", "D"] }, // 100
      { id: "s2", nama: "Bella Safitri", jawaban: ["A", "C", "B", "E", "C", "A", "C", "B", "E", "D"] }, // 90
      { id: "s3", nama: "Chandra Wijaya", jawaban: ["A", "B", "B", "E", "D", "A", "C", "B", "E", "A"] }, // 80
      { id: "s4", nama: "Dina Marlina", jawaban: ["A", "C", "B", "A", "D", "A", "C", "B", "E", "D"] }, // 90
      { id: "s5", nama: "Eko Prasetyo", jawaban: ["A", "C", "B", "E", "D", "B", "A", "B", "E", "D"] }, // 80
      { id: "s6", nama: "Fanny Anggraini", jawaban: ["A", "C", "A", "C", "D", "A", "C", "B", "D", "D"] }, // 70
      { id: "s7", nama: "Gilang Ramadhan", jawaban: ["B", "C", "B", "E", "D", "A", "A", "C", "E", "D"] }, // 70
      { id: "s8", nama: "Hana Lestari", jawaban: ["A", "A", "B", "A", "D", "A", "C", "A", "E", "D"] }, // 70
      { id: "s9", nama: "Indra Lesmana", jawaban: ["C", "C", "B", "E", "A", "B", "C", "B", "E", "D"] }, // 70
      { id: "s10", nama: "Kartika Sari", jawaban: ["A", "C", "C", "E", "B", "A", "D", "B", "A", "D"] }, // 60
      { id: "s11", nama: "Lucky Hakim", jawaban: ["A", "B", "D", "A", "C", "A", "C", "A", "E", "D"] }, // 50
      { id: "s12", nama: "Mega Handayani", jawaban: ["C", "D", "D", "B", "B", "C", "A", "B", "C", "D"] }, // 20
      { id: "s13", nama: "Naufal Alamsyah", jawaban: ["A", "A", "A", "A", "B", "D", "E", "C", "A", "B"] }, // 10
      { id: "s14", nama: "Oki Saputra", jawaban: ["E", "E", "D", "C", "B", "B", "B", "A", "D", "A"] } // 0
    ]
  },
  {
    name: "Ujian Matematika Dasar (Skewed Mudah)",
    description: "Sebaran nilai yang cenderung sangat tinggi. Mayoritas soal terlalu mudah, reliabilitas sedang.",
    options: ["A", "B", "C", "D"],
    passingScore: 65,
    keys: ["B", "A", "D", "C", "B", "A", "D", "C"],
    students: [
      { id: "m1", nama: "Ahmad Dani", jawaban: ["B", "A", "D", "C", "B", "A", "D", "C"] }, // 100
      { id: "m2", nama: "Bunga Jelitha", jawaban: ["B", "A", "D", "C", "B", "A", "D", "C"] }, // 100
      { id: "m3", nama: "Citra Kirana", jawaban: ["B", "A", "D", "C", "B", "A", "D", "C"] }, // 100
      { id: "m4", nama: "Dimas Anggara", jawaban: ["B", "A", "D", "C", "B", "A", "A", "C"] }, // 87.5
      { id: "m5", nama: "Elvira Devinamira", jawaban: ["B", "A", "C", "C", "B", "A", "D", "C"] }, // 87.5
      { id: "m6", nama: "Fero Walandouw", jawaban: ["B", "A", "D", "C", "A", "A", "D", "C"] }, // 87.5
      { id: "m7", nama: "Gisella Anastasia", jawaban: ["B", "A", "D", "B", "B", "A", "D", "C"] }, // 87.5
      { id: "m8", nama: "Hito Caesar", jawaban: ["B", "B", "D", "C", "B", "A", "D", "C"] }, // 87.5
      { id: "m9", nama: "Irish Bella", jawaban: ["B", "A", "D", "C", "B", "B", "D", "A"] }, // 75
      { id: "m10", nama: "Jefri Nichol", jawaban: ["A", "A", "D", "C", "B", "A", "C", "C"] } // 75
    ]
  },
  {
    name: "Sains Fisika Olimpiade (Skewed Sulit)",
    description: "Sebaran nilai yang minim/sulit. Menghasilkan statistik kesukaran yang sangat tinggi, nilai rendah, daya pembeda tajam.",
    options: ["A", "B", "C", "D", "E"],
    passingScore: 60,
    keys: ["E", "E", "A", "B", "C", "D"],
    students: [
      { id: "f1", nama: "Reza Rahadian", jawaban: ["E", "E", "A", "B", "C", "C"] }, // 83.3
      { id: "f2", nama: "Chelsea Islan", jawaban: ["E", "D", "A", "B", "C", "D"] }, // 83.3
      { id: "f3", nama: "Pevita Pearce", jawaban: ["E", "E", "B", "B", "C", "A"] }, // 66.7
      { id: "f4", nama: "Nicholas Saputra", jawaban: ["A", "E", "A", "A", "C", "D"] }, // 66.7
      { id: "f5", nama: "Dian Sastrowardoyo", jawaban: ["B", "C", "A", "B", "D", "D"] }, // 50
      { id: "f6", nama: "Joe Taslim", jawaban: ["E", "A", "C", "B", "A", "B"] }, // 33.3
      { id: "f7", nama: "Iko Uwais", jawaban: ["A", "B", "A", "D", "B", "C"] }, // 16.7
      { id: "f8", nama: "Yayan Ruhian", jawaban: ["C", "C", "D", "A", "E", "A"] }, // 0
      { id: "f9", nama: "Rio Dewanto", jawaban: ["D", "A", "B", "C", "A", "B"] }, // 0
      { id: "f10", nama: "Adinia Wirasti", jawaban: ["B", "B", "C", "D", "E", "A"] } // 0
    ]
  }
];
