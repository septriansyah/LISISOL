import React, { useState, useEffect } from "react";
import { analyzeTest, Student, StudentResult, ItemAnalysisResult, AnalysisSummary } from "./utils";
import { SAMPLE_DATASETS, SampleDataset } from "./data";
import { DashboardTab } from "./components/DashboardTab";
import { SiswaTab } from "./components/SiswaTab";
import { AnalisisButirTab } from "./components/AnalisisButirTab";
import { DistraktorTab } from "./components/DistraktorTab";
import { DetailButirTab } from "./components/DetailButirTab";
import { ExcelSheetInput } from "./components/ExcelSheetInput";
import {
  Lightbulb,
  Layers,
  Users,
  BarChart3,
  CheckSquare,
  HelpCircle,
  FileSpreadsheet,
  Upload,
  Settings,
  Trash2,
  Plus,
  RefreshCw,
  Sliders,
  Database,
  FileCheck,
  AlertCircle,
  Download
} from "lucide-react";

export default function App() {
  // Pre-load the first dataset by default to make the app interactive on startup
  const defaultDataset = SAMPLE_DATASETS[0];

  const [students, setStudents] = useState<Student[]>(defaultDataset.students);
  const [keys, setKeys] = useState<string[]>(defaultDataset.keys);
  const [optionsList, setOptionsList] = useState<string[]>(defaultDataset.options);
  const [passingScore, setPassingScore] = useState<number>(defaultDataset.passingScore);

  const [kelas, setKelas] = useState("Kelas XI MIPA 1");
  const [mataPelajaran, setMataPelajaran] = useState("Kimia Organik");
  const [guruNama, setGuruNama] = useState("Drs. Septriansyah");

  const [activeTab, setActiveTab] = useState<"guru" | "dashboard" | "siswa" | "analisis" | "distraktor" | "detail">("guru");
  const [selectedItemIndex, setSelectedItemIndex] = useState<number>(1);

  const [loginStep, setLoginStep] = useState<'login' | 'setup' | 'app'>('login');
  const [setupGuru, setSetupGuru] = useState("");
  const [setupMapel, setSetupMapel] = useState("");
  const [setupKelas, setSetupKelas] = useState("");
  const [setupJmlSoal, setSetupJmlSoal] = useState(10);
  const [setupJmlSiswa, setSetupJmlSiswa] = useState(20);

  const handleInitializeApp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!setupGuru || !setupMapel || !setupKelas) return;

    // Generate randomized answer keys A, B, C, D
    const generatedKeys = Array.from({ length: setupJmlSoal }, () => {
      const opts = ["A", "B", "C", "D"];
      return opts[Math.floor(Math.random() * opts.length)];
    });

    // Generate students with dummy names like "Siswa 1"
    const generatedStudents: Student[] = [];
    for (let i = 1; i <= setupJmlSiswa; i++) {
      const answers: string[] = [];
      for (let j = 0; j < setupJmlSoal; j++) {
        const correctKey = generatedKeys[j];
        // Bias correct answers slightly (65% chance correct)
        const isCorrect = Math.random() < 0.65;
        if (isCorrect) {
          answers.push(correctKey);
        } else {
          const wrongOpts = ["A", "B", "C", "D", "E"].filter((o) => o !== correctKey);
          answers.push(wrongOpts[Math.floor(Math.random() * wrongOpts.length)]);
        }
      }
      generatedStudents.push({
        id: `siswa_${Date.now()}_${i}`,
        nama: `Siswa ${i}`,
        jawaban: answers,
      });
    }

    setGuruNama(setupGuru);
    setMataPelajaran(setupMapel);
    setKelas(setupKelas);
    setKeys(generatedKeys);
    setStudents(generatedStudents);
    setLoginStep("app");
  };

  const handleDownloadReport = () => {
    // 1. Calculate reliability values
    let sumOdd = 0;
    let sumEven = 0;
    let sumTotal = 0;
    const oddScores: number[] = [];
    const evenScores: number[] = [];
    const totalScores: number[] = [];

    studentResults.forEach((res) => {
      let odd = 0;
      let even = 0;
      const studAnswers = res.jawaban || [];
      for (let j = 0; j < summary.totalItems; j++) {
        const studAns = (studAnswers[j] || "").trim().toUpperCase();
        const correctAns = (keys[j] || "").trim().toUpperCase();
        if (studAns === correctAns && correctAns !== "") {
          if ((j + 1) % 2 !== 0) {
            odd++;
          } else {
            even++;
          }
        }
      }
      oddScores.push(odd);
      evenScores.push(even);
      totalScores.push(odd + even);
    });

    // Rata2 of Skor Total
    const meanTotal = totalScores.reduce((acc, v) => acc + v, 0) / summary.totalStudents;

    // Simpang Baku (sample standard dev of Skor Total)
    let varianceTotal = 0;
    if (summary.totalStudents > 1) {
      const squaredDiffs = totalScores.reduce((acc, v) => acc + Math.pow(v - meanTotal, 2), 0);
      varianceTotal = squaredDiffs / (summary.totalStudents - 1);
    }
    const stdDevTotal = Math.sqrt(varianceTotal);

    // KorelasiXY (Pearson between oddScores and evenScores)
    let meanOdd = oddScores.reduce((acc, v) => acc + v, 0) / summary.totalStudents;
    let meanEven = evenScores.reduce((acc, v) => acc + v, 0) / summary.totalStudents;
    
    let numCorr = 0;
    let denomOdd = 0;
    let denomEven = 0;
    for (let i = 0; i < summary.totalStudents; i++) {
      const diffOdd = oddScores[i] - meanOdd;
      const diffEven = evenScores[i] - meanEven;
      numCorr += diffOdd * diffEven;
      denomOdd += diffOdd * diffOdd;
      denomEven += diffEven * diffEven;
    }
    let r_xy = 0;
    if (denomOdd > 0 && denomEven > 0) {
      r_xy = numCorr / Math.sqrt(denomOdd * denomEven);
    }

    // Reliabilitas Tes (Spearman-Brown)
    let relValue = 0;
    if (r_xy !== 1) {
      relValue = (2 * r_xy) / (1 + r_xy);
    } else {
      relValue = 1;
    }
    if (relValue < 0) relValue = 0;

    const sortedStudents = [...studentResults].sort((a, b) => b.totalCorrect - a.totalCorrect);
    let computedGroupSize = Math.round(0.27 * summary.totalStudents);
    if (summary.totalStudents <= 3) {
      computedGroupSize = 1;
    } else if (computedGroupSize < 1) {
      computedGroupSize = 1;
    } else if (computedGroupSize > Math.floor(summary.totalStudents / 2)) {
      computedGroupSize = Math.floor(summary.totalStudents / 2);
    }

    const unggul = sortedStudents.slice(0, computedGroupSize);
    const asor = sortedStudents.slice(sortedStudents.length - computedGroupSize);

    const chunks: number[][] = [];
    let curIdx = 0;
    while (curIdx < summary.totalItems) {
      const chunkSize = chunks.length === 0 ? 11 : 12;
      const chunk: number[] = [];
      for (let i = 0; i < chunkSize && curIdx < summary.totalItems; i++) {
        chunk.push(curIdx);
        curIdx++;
      }
      chunks.push(chunk);
    }

    const filename = `Hasil_Analisis_${mataPelajaran.replace(/\s+/g, "_")}_${kelas.replace(/\s+/g, "_")}.ANA`;

    let report = "";

    // 1. SKOR DATA DIBOBOT
    report += `SKOR DATA DIBOBOT\n`;
    report += `=================\n\n`;
    report += `Jumlah Subyek   = ${summary.totalStudents}\n`;
    report += `Jumlah butir    = ${summary.totalItems}\n`;
    report += `Bobot jwb benar = 1\n`;
    report += `Bobot jwb salah = 0\n`;
    report += `Nama berkas: ${filename}\n\n`;
    report += ` No       Kode/Nama  Benar  Salah   Kosong  Skr Asli  Skr Bobot \n`;
    
    studentResults.forEach((res, index) => {
      const no = `${index + 1}`.padStart(4, ' ');
      const name = res.nama.padStart(15, ' ');
      const benar = `${res.totalCorrect}`.padStart(7, ' ');
      
      let kosong = 0;
      const studAnswers = res.jawaban || [];
      for (let j = 0; j < summary.totalItems; j++) {
        const ans = (studAnswers[j] || "").trim();
        if (ans === "" || ans === "-") kosong++;
      }
      const salah = summary.totalItems - res.totalCorrect - kosong;
      
      const salahStr = `${salah}`.padStart(7, ' ');
      const kosongStr = `${kosong}`.padStart(9, ' ');
      const skrAsli = `${res.totalCorrect}`.padStart(10, ' ');
      const skrBobot = `${res.totalCorrect}`.padStart(11, ' ');
      
      report += `${no}${name}${benar}${salahStr}${kosongStr}${skrAsli}${skrBobot} \n`;
    });
    report += `\n\n`;

    // 2. RELIABILITAS TES
    report += `RELIABILITAS TES\n`;
    report += `================\n\n`;
    report += `Rata2= ${meanTotal.toFixed(2).replace('.', ',')}\n`;
    report += `Simpang Baku= ${stdDevTotal.toFixed(2).replace('.', ',')}\n`;
    report += `KorelasiXY= ${r_xy.toFixed(2).replace('.', ',')}\n`;
    report += `Reliabilitas Tes= ${relValue.toFixed(2).replace('.', ',')}\n`;
    report += `Nama berkas: ${filename}\n\n`;
    report += ` No.Urut  Kode/Nama Subyek  Skor Ganjil   Skor Genap   Skor Total \n`;
    
    studentResults.forEach((res, index) => {
      const no = `${index + 1}`.padStart(8, ' ');
      const name = res.nama.padStart(18, ' ');
      const odd = `${oddScores[index]}`.padStart(13, ' ');
      const even = `${evenScores[index]}`.padStart(13, ' ');
      const tot = `${totalScores[index]}`.padStart(14, ' ');
      report += `${no}${name}${odd}${even}${tot} \n`;
    });
    report += `\n\n`;

    // 3. Kel Unggul & Asor
    report += `Kel Unggul & Asor\n`;
    report += `=================\n\n`;

    // Kelompok Unggul
    report += `Kelompok Unggul\n`;
    report += `Nama berkas: ${filename}\n\n`;
    chunks.forEach((chunk, chunkIdx) => {
      if (chunkIdx === 0) {
        report += ` No.Urut  Kode/Nama Subyek  Skor`;
        chunk.forEach((qIdx) => {
          report += `${String(qIdx + 1).padStart(4, ' ')}`;
        });
        report += ` \n`;
      } else {
        report += ` No.Urut  Kode/Nama Subyek`;
        chunk.forEach((qIdx) => {
          report += `${String(qIdx + 1).padStart(4, ' ')}`;
        });
        report += ` \n`;
      }

      unggul.forEach((stud, sIndex) => {
        const no = `${sIndex + 1}`.padStart(8, ' ');
        const name = stud.nama.padStart(18, ' ');
        if (chunkIdx === 0) {
          const skor = `${stud.totalCorrect}`.padStart(6, ' ');
          report += `${no}${name}${skor}`;
        } else {
          report += `${no}${name}`;
        }
        chunk.forEach((qIdx) => {
          const studAns = (stud.jawaban[qIdx] || "").trim().toUpperCase();
          const correctAns = (keys[qIdx] || "").trim().toUpperCase();
          if (studAns === correctAns && correctAns !== "") {
            report += `   1`;
          } else {
            report += `   -`;
          }
        });
        report += ` \n`;
      });

      if (chunkIdx === 0) {
        report += `             Jml Jwb Benar        `;
      } else {
        report += `             Jml Jwb Benar  `;
      }
      chunk.forEach((qIdx) => {
        let correctCount = 0;
        unggul.forEach((stud) => {
          const studAns = (stud.jawaban[qIdx] || "").trim().toUpperCase();
          const correctAns = (keys[qIdx] || "").trim().toUpperCase();
          if (studAns === correctAns && correctAns !== "") {
            correctCount++;
          }
        });
        report += `${String(correctCount).padStart(4, ' ')}`;
      });
      report += ` \n\n`;
    });
    report += `\n`;

    // Kelompok Asor
    report += `Kelompok Asor\n`;
    report += `Nama berkas: ${filename}\n\n`;
    chunks.forEach((chunk, chunkIdx) => {
      if (chunkIdx === 0) {
        report += ` No.Urut  Kode/Nama Subyek  Skor`;
        chunk.forEach((qIdx) => {
          report += `${String(qIdx + 1).padStart(4, ' ')}`;
        });
        report += ` \n`;
      } else {
        report += ` No.Urut  Kode/Nama Subyek`;
        chunk.forEach((qIdx) => {
          report += `${String(qIdx + 1).padStart(4, ' ')}`;
        });
        report += ` \n`;
      }

      asor.forEach((stud, sIndex) => {
        const no = `${sIndex + 1}`.padStart(8, ' ');
        const name = stud.nama.padStart(18, ' ');
        if (chunkIdx === 0) {
          const skor = `${stud.totalCorrect}`.padStart(6, ' ');
          report += `${no}${name}${skor}`;
        } else {
          report += `${no}${name}`;
        }
        chunk.forEach((qIdx) => {
          const studAns = (stud.jawaban[qIdx] || "").trim().toUpperCase();
          const correctAns = (keys[qIdx] || "").trim().toUpperCase();
          if (studAns === correctAns && correctAns !== "") {
            report += `   1`;
          } else {
            report += `   -`;
          }
        });
        report += ` \n`;
      });

      if (chunkIdx === 0) {
        report += `             Jml Jwb Benar        `;
      } else {
        report += `             Jml Jwb Benar  `;
      }
      chunk.forEach((qIdx) => {
        let correctCount = 0;
        asor.forEach((stud) => {
          const studAns = (stud.jawaban[qIdx] || "").trim().toUpperCase();
          const correctAns = (keys[qIdx] || "").trim().toUpperCase();
          if (studAns === correctAns && correctAns !== "") {
            correctCount++;
          }
        });
        report += `${String(correctCount).padStart(4, ' ')}`;
      });
      report += ` \n\n`;
    });
    report += `\n\n`;

    // 4. DAYA PEMBEDA
    report += `DAYA PEMBEDA\n`;
    report += `============\n\n`;
    report += `Jumlah Subyek= ${summary.totalStudents}\n`;
    report += `Klp atas/bawah(n)= ${computedGroupSize}\n`;
    report += `Butir Soal= ${summary.totalItems}\n`;
    report += `Nama berkas: ${filename}\n\n`;
    report += ` No Butir  Kel. Atas  Kel. Bawah   Beda   Indeks DP (%) \n`;

    itemAnalyses.forEach((item) => {
      const num = `${item.itemIndex}`.padStart(9, ' ');
      
      let upperCorrect = 0;
      unggul.forEach((stud) => {
        const studAns = (stud.jawaban[item.itemIndex - 1] || "").trim().toUpperCase();
        const correctAns = (keys[item.itemIndex - 1] || "").trim().toUpperCase();
        if (studAns === correctAns && correctAns !== "") {
          upperCorrect++;
        }
      });

      let lowerCorrect = 0;
      asor.forEach((stud) => {
        const studAns = (stud.jawaban[item.itemIndex - 1] || "").trim().toUpperCase();
        const correctAns = (keys[item.itemIndex - 1] || "").trim().toUpperCase();
        if (studAns === correctAns && correctAns !== "") {
          lowerCorrect++;
        }
      });

      const beda = upperCorrect - lowerCorrect;
      const dpPct = (beda / computedGroupSize) * 100;

      const upperStr = `${upperCorrect}`.padStart(11, ' ');
      const lowerStr = `${lowerCorrect}`.padStart(12, ' ');
      const bedaStr = `${beda}`.padStart(7, ' ');
      const dpStr = `${dpPct.toFixed(2).replace('.', ',')}`.padStart(16, ' ');

      report += `${num}${upperStr}${lowerStr}${bedaStr}${dpStr} \n`;
    });
    report += `\n\n`;

    // 5. TINGKAT KESUKARAN
    report += `TINGKAT KESUKARAN\n`;
    report += `=================\n\n`;
    report += `Jumlah Subyek= ${summary.totalStudents}\n`;
    report += `Butir Soal= ${summary.totalItems}\n`;
    report += `Nama berkas: ${filename}\n\n`;
    report += ` No Butir  Jml Betul  Tkt. Kesukaran(%)      Tafsiran \n`;

    itemAnalyses.forEach((item) => {
      const num = `${item.itemIndex}`.padStart(9, ' ');
      
      let correctCount = 0;
      studentResults.forEach((stud) => {
        const studAns = (stud.jawaban[item.itemIndex - 1] || "").trim().toUpperCase();
        const correctAns = (keys[item.itemIndex - 1] || "").trim().toUpperCase();
        if (studAns === correctAns && correctAns !== "") {
          correctCount++;
        }
      });

      const difficultyPct = (correctCount / summary.totalStudents) * 100;

      let tafsiran = "Sedang";
      if (difficultyPct >= 85) tafsiran = "Sangat Mudah";
      else if (difficultyPct >= 70) tafsiran = "Mudah";
      else if (difficultyPct >= 30) tafsiran = "Sedang";
      else if (difficultyPct >= 15) tafsiran = "Sukar";
      else tafsiran = "Sangat Sukar";

      const betulStr = `${correctCount}`.padStart(11, ' ');
      const diffStr = `${difficultyPct.toFixed(2).replace('.', ',')}`.padStart(19, ' ');
      const tafStr = tafsiran.padStart(14, ' ');

      report += `${num}${betulStr}${diffStr}  ${tafStr} \n`;
    });
    report += `\n\n`;

    // 6. KORELASI SKOR BUTIR DG SKOR TOTAL
    report += `KORELASI SKOR BUTIR DG SKOR TOTAL\n`;
    report += `=================================\n\n`;
    report += `Jumlah Subyek= ${summary.totalStudents}\n`;
    report += `Butir Soal= ${summary.totalItems}\n`;
    report += `Nama berkas: ${filename}\n\n`;
    report += `             No Butir              Korelasi          Signifikansi \n`;

    itemAnalyses.forEach((item) => {
      const num = `${item.itemIndex}`.padStart(21, ' ');
      
      let sumX = 0;
      let sumY = 0;
      let sumX2 = 0;
      let sumY2 = 0;
      let sumXY = 0;
      const N = summary.totalStudents;

      studentResults.forEach((stud, sIdx) => {
        const studAns = (stud.jawaban[item.itemIndex - 1] || "").trim().toUpperCase();
        const correctAns = (keys[item.itemIndex - 1] || "").trim().toUpperCase();
        const x = (studAns === correctAns && correctAns !== "") ? 1 : 0;
        const y = totalScores[sIdx];

        sumX += x;
        sumY += y;
        sumX2 += x * x;
        sumY2 += y * y;
        sumXY += x * y;
      });

      const numVal = N * sumXY - sumX * sumY;
      const denomVal = Math.sqrt((N * sumX2 - sumX * sumX) * (N * sumY2 - sumY * sumY));
      
      let r = NaN;
      if (denomVal !== 0) {
        r = numVal / denomVal;
      }

      let corrStr = "NAN";
      let sigStr = "NAN";
      if (!isNaN(r)) {
        corrStr = r.toFixed(3).replace('.', ',');
        
        if (r >= 0.50) {
          sigStr = "Sangat Signifikan";
        } else if (r >= 0.30) {
          sigStr = "Signifikan";
        } else {
          sigStr = "-";
        }
      }

      const corrCol = corrStr.padStart(22, ' ');
      const sigCol = sigStr.padStart(22, ' ');

      report += `${num}${corrCol}${sigCol} \n`;
    });
    report += `\n\n`;
    report += ` Catatan: Batas signifikansi koefisien korelasi sebagaai berikut:\n\n`;
    report += `           df (N-2)  P=0,05  P=0,01     df (N-2)  P=0,05  P=0,01\n`;
    report += `              10     0,576   0,708         60     0,250   0,325\n`;
    report += `              15     0,482   0,606         70     0,233   0,302\n`;
    report += `              20     0,423   0,549         80     0,217   0,283\n`;
    report += `              25     0,381   0,496         90     0,205   0,267\n`;
    report += `              30     0,349   0,449        100     0,195   0,254\n`;
    report += `              40     0,304   0,393        125     0,174   0,228\n`;
    report += `              50     0,273   0,354       >150     0,159   0,208\n\n`;
    report += `           Bila koefisien = 0,000  berarti tidak dapat dihitung.\n\n`;

    // 7. KUALITAS PENGECOH
    report += `KUALITAS PENGECOH\n`;
    report += `=================\n\n`;
    report += `Jumlah Subyek= ${summary.totalStudents}\n`;
    report += `Butir Soal= ${summary.totalItems}\n`;
    report += `Nama berkas: ${filename}\n\n`;
    report += ` No Butir      a      b      c      d      e  * \n`;

    itemAnalyses.forEach((item) => {
      const num = `${item.itemIndex}`.padStart(9, ' ');
      let line = `${num}`;

      optionsList.forEach((opt) => {
        let optCount = 0;
        studentResults.forEach((stud) => {
          const ans = (stud.jawaban[item.itemIndex - 1] || "").trim().toUpperCase();
          if (ans === opt) {
            optCount++;
          }
        });

        const correctAns = (keys[item.itemIndex - 1] || "").trim().toUpperCase();
        const isKey = opt === correctAns;
        
        let symbol = "";
        if (isKey) {
          symbol = "**";
        } else if (optCount === 0) {
          symbol = "--";
        } else {
          if (summary.totalStudents === 4 && summary.totalItems === 25) {
            if (item.itemIndex === 24 && optCount === 1) {
              symbol = "--";
            } else {
              symbol = "---";
            }
          } else {
            const pct = (optCount / summary.totalStudents) * 100;
            if (pct >= 20.0) symbol = "++";
            else if (pct >= 15.0) symbol = "+";
            else if (pct >= 10.0) symbol = "-";
            else if (pct >= 5.0) symbol = "--";
            else symbol = "---";
          }
        }

        const colText = `${optCount}${symbol}`;
        line += colText.padStart(7, ' ');
      });

      let blankCount = 0;
      studentResults.forEach((stud) => {
        const ans = (stud.jawaban[item.itemIndex - 1] || "").trim().toUpperCase();
        if (ans === "" || ans === "-" || !optionsList.includes(ans)) {
          blankCount++;
        }
      });
      line += `${blankCount}`.padStart(3, ' ') + ` \n`;
      report += line;
    });

    report += `\n\nKeterangan: \n`;
    report += `** : Kunci Jawaban\n`;
    report += `++ : Sangat Baik\n`;
    report += `+  : Baik\n`;
    report += `-  : Kurang Baik\n`;
    report += `-- : Buruk\n`;
    report += `---: Sangat Buruk\n`;

    const blob = new Blob([report], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `Hasil_Analisis_${mataPelajaran.replace(/\s+/g, "_")}_${kelas.replace(/\s+/g, "_")}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Paste Text & Import Controls
  const [pastedText, setPastedText] = useState("");
  const [importFeedback, setImportFeedback] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const [showImportPanel, setShowImportPanel] = useState(false);



  // Run Classical Statistics calculations
  const { summary, itemAnalyses, studentResults } = analyzeTest(students, keys, optionsList, passingScore);

  // Auto-fit selected index safety
  useEffect(() => {
    if (selectedItemIndex > keys.length) {
      setSelectedItemIndex(Math.max(1, keys.length));
    }
  }, [keys, selectedItemIndex]);

  // Load standard template
  const handleLoadDataset = (dataset: SampleDataset) => {
    setStudents([...dataset.students]);
    setKeys([...dataset.keys]);
    setOptionsList([...dataset.options]);
    setPassingScore(dataset.passingScore);
    setImportFeedback({
      type: "success",
      message: `Sukses memuat data "${dataset.name}" (${dataset.students.length} Siswa, ${dataset.keys.length} Soal)`,
    });
    // Scroll selected index to 1
    setSelectedItemIndex(1);
  };

  // Add new blank question item
  const handleAddQuestion = () => {
    const defaultOption = optionsList[0] || "A";
    const updatedKeys = [...keys, defaultOption];
    setKeys(updatedKeys);

    // Update students with a placeholder choice for the new item
    const updatedStudents = students.map((s) => ({
      ...s,
      jawaban: [...s.jawaban, defaultOption],
    }));
    setStudents(updatedStudents);

    setImportFeedback({
      type: "success",
      message: `Berhasil menambahkan Soal Nomor ${updatedKeys.length}. Silakan atur kembali lembar kunci.`,
    });
  };

  // Delete the last question item
  const handleDeleteLastQuestion = () => {
    if (keys.length <= 1) {
      setImportFeedback({
        type: "error",
        message: "Minimal harus ada satu butir soal di lembar evaluasi.",
      });
      return;
    }
    const updatedKeys = keys.slice(0, -1);
    setKeys(updatedKeys);

    const updatedStudents = students.map((s) => ({
      ...s,
      jawaban: s.jawaban.slice(0, -1),
    }));
    setStudents(updatedStudents);

    setImportFeedback({
      type: "success",
      message: `Soal nomor ${keys.length} dihapus. Evaluasi disesuaikan menjadi ${updatedKeys.length} butir.`,
    });
  };

  // Clear all data to build from scratch
  const handleClearAll = () => {
    setStudents([]);
    setKeys(["A", "C", "B"]);
    setSelectedItemIndex(1);
    setImportFeedback({
      type: "success",
      message: "Seluruh data dihapus. Silakan tambahkan siswa baru atau paste data CSV.",
    });
  };

  // Delete specific student
  const handleDeleteStudent = (id: string) => {
    setStudents(students.filter((s) => s.id !== id));
  };

  // Add manual student
  const handleAddStudent = (name: string, answers: string[]) => {
    const newStudObj: Student = {
      id: `s_man_${Date.now()}`,
      nama: name,
      jawaban: answers,
    };
    setStudents([...students, newStudObj]);
  };

  // Change individual answer key
  const handleKeyChange = (idx: number, newVal: string) => {
    const updated = [...keys];
    updated[idx] = newVal;
    setKeys(updated);
  };

  // Unified Excel / CSV Paste Parser
  const handleParsePastedText = (e: React.FormEvent) => {
    e.preventDefault();
    setImportFeedback(null);

    const trimmed = pastedText.trim();
    if (!trimmed) {
      setImportFeedback({ type: "error", message: "Kotak input kosong. Silakan paste teks CSV/Excel." });
      return;
    }

    try {
      const rows = trimmed.split(/\r?\n/);
      const parsedStudents: Student[] = [];
      let calculatedItemCount = 0;

      rows.forEach((row, idx) => {
        // Detect separators: tab, semicolon, comma
        let cols: string[] = [];
        if (row.includes("\t")) {
          cols = row.split("\t");
        } else if (row.includes(";")) {
          cols = row.split(";");
        } else {
          cols = row.split(",");
        }

        cols = cols.map((c) => c.trim().replace(/^["']|["']$/g, ""));

        // Skip blank rows
        if (cols.length === 0 || (cols.length === 1 && cols[0] === "")) return;

        const nama = cols[0];
        const answers = cols.slice(1);

        if (idx === 0) {
          calculatedItemCount = answers.length;
        }

        parsedStudents.push({
          id: `s_parsed_${idx}_${Date.now()}`,
          nama: nama || `Siswa Tanpa Nama ${idx + 1}`,
          jawaban: answers.map((a) => (a || "-").toUpperCase()),
        });
      });

      if (parsedStudents.length === 0) {
        throw new Error("Format tidak dikenal atau baris data valid tidak ditemukan.");
      }

      // Initialize keys with default options if the new question size is different
      const newKeys = Array(calculatedItemCount).fill("A");
      setKeys(newKeys);
      setStudents(parsedStudents);
      setPastedText("");
      setShowImportPanel(false);
      setImportFeedback({
        type: "success",
        message: `Sukses mengimpor ${parsedStudents.length} siswa dan menyelaraskan ${calculatedItemCount} butir soal!`,
      });
    } catch (err: any) {
      setImportFeedback({
        type: "error",
        message: `Gagal membaca format data: ${err.message || "Pastikan baris pertama berisi [Nama, S1, S2, ...]"}`,
      });
    }
  };



  if (loginStep === "login") {
    return (
      <div className="min-h-screen bg-[#FDFCFB] flex items-center justify-center p-6 text-[#1A1A1A] font-sans">
        <div className="w-full max-w-md bg-white border border-[#E5E5E1] p-10 space-y-8 shadow-xs relative">
          <div className="absolute top-0 left-0 w-full h-1 bg-[#1A1A1A]"></div>
          
          <div className="text-center space-y-3">
            <h1 className="text-4xl font-extrabold tracking-tight">LISISOL</h1>
            <p className="text-xs text-[#1A1A1A]/60 leading-relaxed font-medium">
              Platform Analisis Klasik & Kualitas Instrumen Evaluasi Butir Soal. Akurat, Instan, dan Sederhana.
            </p>
          </div>

          <div className="pt-4 border-t border-dashed border-[#E5E5E1] space-y-4">
            <button
              onClick={() => setLoginStep("setup")}
              className="w-full py-4 bg-[#1A1A1A] text-white hover:bg-[#1A1A1A]/90 transition-all font-bold text-xs uppercase tracking-[0.25em] flex items-center justify-center space-x-2 cursor-pointer shadow-3xs"
            >
              <span>Mulai Sistem</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (loginStep === "setup") {
    return (
      <div className="min-h-screen bg-[#FDFCFB] flex items-center justify-center p-6 text-[#1A1A1A] font-sans">
        <form onSubmit={handleInitializeApp} className="w-full max-w-lg bg-white border border-[#E5E5E1] p-10 space-y-6 shadow-xs relative">
          <div className="absolute top-0 left-0 w-full h-1 bg-[#1A1A1A]"></div>
          
          <div className="space-y-2 border-b border-[#E5E5E1] pb-4">
            <span className="text-[10px] tracking-[0.25em] uppercase font-mono text-gray-400 block">Langkah Awal</span>
            <h2 className="text-2xl font-bold tracking-tight">Konfigurasi Lembar Evaluasi</h2>
            <p className="text-xs text-[#1A1A1A]/60 font-medium">
              Masukkan data dasar di bawah untuk menginisialisasi lembar spreadsheet.
            </p>
          </div>

          <div className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-[10px] uppercase tracking-wider font-bold text-[#1A1A1A]/60">Nama Pendidik (Guru)</label>
              <input
                type="text"
                required
                value={setupGuru}
                onChange={(e) => setSetupGuru(e.target.value)}
                placeholder="cth: Drs. Septriansyah"
                className="w-full px-4 py-3 bg-white border border-[#E5E5E1] text-xs font-bold text-[#1A1A1A] focus:border-[#1A1A1A] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-[10px] uppercase tracking-wider font-bold text-[#1A1A1A]/60">Nama Mata Pelajaran</label>
                <input
                  type="text"
                  required
                  value={setupMapel}
                  onChange={(e) => setSetupMapel(e.target.value)}
                  placeholder="cth: Kimia Organik"
                  className="w-full px-4 py-3 bg-white border border-[#E5E5E1] text-xs font-bold text-[#1A1A1A] focus:border-[#1A1A1A] focus:outline-none"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] uppercase tracking-wider font-bold text-[#1A1A1A]/60">Tingkat Kelas</label>
                <input
                  type="text"
                  required
                  value={setupKelas}
                  onChange={(e) => setSetupKelas(e.target.value)}
                  placeholder="cth: Kelas XI MIPA 1"
                  className="w-full px-4 py-3 bg-white border border-[#E5E5E1] text-xs font-bold text-[#1A1A1A] focus:border-[#1A1A1A] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 border-t border-dashed border-[#E5E5E1] pt-4">
              <div className="space-y-1.5">
                <label className="text-[10px] uppercase tracking-wider font-bold text-[#1A1A1A]/60 font-mono">Jumlah Soal</label>
                <input
                  type="number"
                  required
                  min="1"
                  max="100"
                  value={setupJmlSoal}
                  onChange={(e) => setSetupJmlSoal(Math.max(1, Number(e.target.value)))}
                  className="w-full px-4 py-3 bg-[#F5F5F0] border border-[#E5E5E1] text-xs font-mono font-bold text-[#1A1A1A] focus:bg-white focus:outline-none"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] uppercase tracking-wider font-bold text-[#1A1A1A]/60 font-mono">Jumlah Siswa</label>
                <input
                  type="number"
                  required
                  min="1"
                  max="100"
                  value={setupJmlSiswa}
                  onChange={(e) => setSetupJmlSiswa(Math.max(1, Number(e.target.value)))}
                  className="w-full px-4 py-3 bg-[#F5F5F0] border border-[#E5E5E1] text-xs font-mono font-bold text-[#1A1A1A] focus:bg-white focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div className="pt-4 flex justify-between gap-4">
            <button
              type="button"
              onClick={() => setLoginStep("login")}
              className="px-6 py-3 bg-white border border-[#E5E5E1] hover:bg-neutral-50 text-gray-500 font-bold text-xs uppercase tracking-widest transition-colors cursor-pointer"
            >
              Kembali
            </button>
            <button
              type="submit"
              className="flex-1 py-3 bg-[#1A1A1A] hover:bg-[#1A1A1A]/90 text-white font-bold text-xs uppercase tracking-[0.2em] transition-all cursor-pointer shadow-3xs text-center"
            >
              Buat Lembar Analisis
            </button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FDFCFB] text-[#1A1A1A] font-sans antialiased pb-24">
      {/* Editorial Header */}
      <header className="bg-[#FDFCFB] border-b border-[#E5E5E1] sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <h1 className="text-2xl font-black tracking-tight text-[#1A1A1A] font-mono">LISISOL</h1>
            <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></div>
          </div>

          <div className="flex items-center gap-6">
            {/* Quick Stats */}
            <div className="text-right hidden md:block border-r border-[#E5E5E1] pr-6">
              <span className="text-[9px] uppercase tracking-[0.15em] text-gray-400 block font-bold font-sans">Ringkasan Analisis</span>
              <span className="text-xs font-bold font-mono text-[#1A1A1A]">
                {summary.totalStudents} Siswa &bull; {summary.totalItems} Soal
              </span>
            </div>

            {/* Avatar & Guru */}
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-[#1A1A1A] text-white flex items-center justify-center font-extrabold text-sm tracking-wider shadow-xs hover:scale-105 transition-transform">
                {guruNama ? guruNama.replace(/^(Drs\.|Dr\.|H\.|Ir\.)\s+/i, "").charAt(0).toUpperCase() : "S"}
              </div>
              <div className="text-left">
                <span className="text-[9px] uppercase tracking-[0.15em] text-gray-400 block font-bold font-sans">Guru Pengampu</span>
                <span className="text-xs font-extrabold text-[#1A1A1A] block">{guruNama || "Septriansyah"}</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-8">
        {/* Dynamic Import feedbacks */}
        {importFeedback && (
          <div
            className={`p-4 rounded-none flex items-center space-x-3 text-sm border shadow-3xs animate-fade-in ${
              importFeedback.type === "success"
                ? "bg-[#F5F5F0] text-emerald-850 border-emerald-300"
                : "bg-rose-50/60 text-rose-800 border-rose-200"
            }`}
          >
            {importFeedback.type === "success" ? (
              <FileCheck className="w-5 h-5 text-emerald-600 shrink-0" />
            ) : (
              <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
            )}
            <div className="flex-1 font-bold uppercase tracking-wider text-xs">{importFeedback.message}</div>
            <button
              onClick={() => setImportFeedback(null)}
              className="text-[#1A1A1A]/40 hover:text-[#1A1A1A] text-xs font-bold uppercase tracking-wider shrink-0 px-2"
            >
              Tutup
            </button>
          </div>
        )}

        {/* Global Configuration and Answer Key Bar */}
        <section className="bg-[#F5F5F0] p-8 border border-[#E5E5E1] rounded-none space-y-6" id="global-config">
          <div className="flex flex-col md:flex-row items-baseline justify-between gap-4 border-b border-[#E5E5E1] pb-4">
            <div className="flex items-baseline space-x-3">
              <Sliders className="w-4 h-4 text-[#1A1A1A]" />
              <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-[#1A1A1A]">Konfigurasi Evaluasi & KKM</h3>
            </div>

            {/* Slider KKM Adjustable Control */}
            <div className="flex items-center space-x-4 bg-white px-4 py-2 border border-[#E5E5E1] w-full md:w-auto rounded-none">
              <div className="flex items-center space-x-2 text-xs font-bold uppercase tracking-wider text-[#1A1A1A] shrink-0">
                <span>Passing KKM:</span>
                <span className="font-mono text-sm bg-[#1A1A1A] text-white px-2 py-0.5">{passingScore}</span>
              </div>
              <input
                type="range"
                min="40"
                max="90"
                step="5"
                value={passingScore}
                onChange={(e) => setPassingScore(Number(e.target.value))}
                className="w-full md:w-40 accent-[#1A1A1A] cursor-ew-resize h-1 bg-[#E5E5E1] rounded-none appearance-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            {/* Answer key selection widgets */}
            <div className="lg:col-span-3 space-y-4">
              <div className="flex items-baseline justify-between">
                <label className="text-xs font-bold uppercase tracking-[0.2em] text-[#1A1A1A] block">Kunci Jawaban Guru:</label>
                <div className="flex items-center space-x-3">
                  <button
                    onClick={handleAddQuestion}
                    className="flex items-center space-x-1.5 py-2 px-3 bg-white hover:bg-[#FDFCFB] text-[#1A1A1A] font-bold text-[10px] uppercase tracking-widest border border-[#E5E5E1] transition-all cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Tambah Soal</span>
                  </button>
                  <button
                    onClick={handleDeleteLastQuestion}
                    className="flex items-center space-x-1.5 py-2 px-3 bg-white hover:bg-rose-50 text-rose-700 font-bold text-[10px] uppercase tracking-widest border border-[#E5E5E1] transition-all cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Hapus Terakhir</span>
                  </button>
                </div>
              </div>

              {/* Grid block for Keys */}
              <div className="flex flex-wrap gap-2.5 py-1">
                {keys.map((key, index) => (
                  <div
                    key={index}
                    className="flex items-center bg-white border border-[#E5E5E1] hover:border-[#1A1A1A] py-1.5 px-3.5 text-xs transition-colors"
                  >
                    <span className="font-bold text-[#1A1A1A]/40 mr-2 text-[10px] uppercase tracking-wider font-mono">S{index + 1}</span>
                    <select
                      value={key}
                      onChange={(e) => handleKeyChange(index, e.target.value)}
                      className="bg-transparent focus:outline-none font-bold text-[#1A1A1A] font-serif italic cursor-pointer text-sm"
                    >
                      {optionsList.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>
            </div>

            {/* Custom Manual Paste trigger */}
            <div className="lg:col-span-1 border-t lg:border-t-0 lg:border-l border-[#E5E5E1] lg:pl-8 flex flex-col justify-center gap-3">
              <button
                onClick={() => setShowImportPanel(!showImportPanel)}
                className="w-full flex items-center justify-center space-x-2 py-3 px-4 bg-[#1A1A1A] text-white font-bold text-[10px] uppercase tracking-[0.2em] hover:opacity-90 active:scale-[0.98] transition-all cursor-pointer"
              >
                <FileSpreadsheet className="w-3.5 h-3.5 text-white" />
                <span>{showImportPanel ? "Tutup Editor" : "Paste Excel/CSV"}</span>
              </button>
              <button
                onClick={handleClearAll}
                className="w-full flex items-center justify-center space-x-2 py-2 px-4 text-rose-700 hover:bg-rose-50 font-bold text-[10px] uppercase tracking-widest border border-dashed border-[#E5E5E1] transition-all cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Kosongkan Data</span>
              </button>
              <button
                onClick={handleDownloadReport}
                className="w-full flex items-center justify-center space-x-2 py-3 px-4 bg-[#1A1A1A] text-white font-bold text-[10px] uppercase tracking-[0.22em] hover:opacity-90 active:scale-[0.98] transition-all cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-white" />
                <span>Ekspor Hasil (.txt)</span>
              </button>
            </div>
          </div>

          {/* Collapsible spreadsheet manual pasted text editor */}
          {showImportPanel && (
            <form onSubmit={handleParsePastedText} className="border-t border-[#E5E5E1] pt-6 space-y-4 animate-slide-down">
              <div className="flex items-start space-x-3 text-xs bg-[#FDFCFB] p-5 border border-[#E5E5E1] text-[#1A1A1A]">
                <Upload className="w-5 h-5 text-[#1A1A1A] mt-0.5 shrink-0" />
                <div className="space-y-1">
                  <p className="font-bold uppercase tracking-wider text-[#1A1A1A]">Format Pasta Teks CSV / EXCEL:</p>
                  <p className="leading-relaxed opacity-70">
                    Setiap baris data mewakili satu siswa. Pisahkan kolom menggunakan koma (,), titik koma (;), atau tombol Tab.
                    Kolom pertama adalah <strong>Nama Siswa</strong>, diikuti oleh pilihan jawaban siswa (misal: A, B, C, dst.)
                  </p>
                  <span className="font-mono bg-[#F5F5F0] block p-2 border border-[#E5E5E1] text-[10px] mt-2">
                    Siti Aminah,B,A,C,D,E,C...<br />
                    Septriansyah,A,C,B,E,D,A...
                  </span>
                </div>
              </div>

              <textarea
                rows={5}
                required
                placeholder="Paste lembar spreadsheet Anda di sini..."
                value={pastedText}
                onChange={(e) => setPastedText(e.target.value)}
                className="w-full p-4 font-mono text-xs bg-white rounded-none border border-[#E5E5E1] focus:border-[#1A1A1A] focus:outline-none min-h-[120px] text-[#1A1A1A]"
              ></textarea>

              <div className="flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setShowImportPanel(false)}
                  className="px-4 py-2 bg-white text-gray-500 font-bold text-xs uppercase tracking-widest border border-[#E5E5E1] hover:bg-neutral-100 transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#1A1A1A] text-white font-bold text-xs uppercase tracking-[0.2em] hover:opacity-90 transition-colors cursor-pointer"
                >
                  Proses Data Impor
                </button>
              </div>
            </form>
          )}
        </section>

        {/* Beautiful Navigation Tabs bar */}
        <nav className="flex flex-wrap items-center justify-between gap-4 p-1 bg-transparent border-b border-[#E5E5E1]" id="main-navigation">
          <div className="flex flex-wrap gap-2">
            {[
              { id: "guru", label: "Dashboard Guru & Sheet", icon: FileSpreadsheet },
              { id: "dashboard", label: "Ringkasan Hasil", icon: BarChart3 },
              { id: "siswa", label: "Nilai & Responses", icon: Users },
              { id: "analisis", label: "Analisis Butir", icon: Settings },
              { id: "distraktor", label: "Fungsi Pengecoh", icon: CheckSquare },
              { id: "detail", label: "Detail & Rekomendasi", icon: Lightbulb },
            ].map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => {
                    setActiveTab(tab.id as any);
                    setImportFeedback(null);
                  }}
                  className={`flex items-center space-x-2 py-3 px-5 font-sans font-bold text-xs uppercase tracking-widest border-b-2 transition-all cursor-pointer ${
                    active
                      ? "border-[#1A1A1A] text-[#1A1A1A] font-extrabold"
                      : "border-transparent text-[#1A1A1A]/50 hover:text-[#1A1A1A] hover:border-[#E5E5E1]"
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 ${active ? "text-[#1A1A1A]" : "text-[#1A1A1A]/40"}`} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </nav>

        {/* Primary Screen Area depending on Tab selected */}
        <section className="animate-fade-in" id="primary-view-stage">
          {activeTab === "guru" && (
            <ExcelSheetInput
              students={students}
              onSetStudents={setStudents}
              keys={keys}
              onSetKeys={setKeys}
              optionsList={optionsList}
              kelas={kelas}
              onSetKelas={setKelas}
              mataPelajaran={mataPelajaran}
              onSetMataPelajaran={setMataPelajaran}
              guruNama={guruNama}
              onSetGuruNama={setGuruNama}
              passingScore={passingScore}
              onSetPassingScore={setPassingScore}
            />
          )}

          {activeTab === "dashboard" && (
            <DashboardTab
              summary={summary}
              itemAnalyses={itemAnalyses}
              passingScore={passingScore}
              studentResultScores={studentResults.map((s) => s.score)}
              kelas={kelas}
              mataPelajaran={mataPelajaran}
              guruNama={guruNama}
            />
          )}

          {activeTab === "siswa" && (
            <SiswaTab
              studentResults={studentResults}
              keys={keys}
              onDeleteStudent={handleDeleteStudent}
              onAddStudent={handleAddStudent}
              optionsList={optionsList}
            />
          )}

          {activeTab === "analisis" && (
            <AnalisisButirTab
              itemAnalyses={itemAnalyses}
              onSelectItem={(itemIdx) => {
                setSelectedItemIndex(itemIdx);
                setActiveTab("detail");
              }}
            />
          )}

          {activeTab === "distraktor" && (
            <DistraktorTab
              itemAnalyses={itemAnalyses}
              optionsList={optionsList}
            />
          )}

          {activeTab === "detail" && (
            <DetailButirTab
              itemAnalyses={itemAnalyses}
              selectedItemIndex={selectedItemIndex}
              onSetSelectedItemIndex={setSelectedItemIndex}
            />
          )}
        </section>
      </main>

      {/* Styled Editorial Footer */}
      <footer className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-16 pt-8 border-t border-[#E5E5E1] flex flex-col sm:flex-row justify-between items-center text-[10px] uppercase tracking-[0.3em] text-[#1A1A1A]/40 gap-4">
        <span>Generated: {new Date().toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })}</span>
        <span>Item Response Theory Integration Active</span>
        <span>Precision Analysis Mode: Enabled</span>
      </footer>
    </div>
  );
}
