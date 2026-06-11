/**
 * Classical Test Theory (CTT) calculations for Anates Web Modern.
 * Implements item validity, reliability (KR-20), difficulty index, discrimination index, and distractor efficiency.
 */

export interface Student {
  id: string;
  nama: string;
  jawaban: string[]; // e.g. ['A', 'B', 'B', 'C', ...]
}

export interface AnalysisSummary {
  totalStudents: number;
  totalItems: number;
  averageScore: number;
  highestScore: number;
  lowestScore: number;
  medianScore: number;
  standardDeviation: number;
  reliabilityKR20: number;
  reliabilityCategory: string;
  passRate: number; // Percent of students with score >= 60 (or KKM)
  goodItemsCount: number; // Items accepted without revision
  averageCorrect: number;
  standardDeviationCorrect: number;
  reliabilityXY: number;
  reliabilitySpearmanBrown: number;
}

export interface DistractorItem {
  option: string;
  count: number;
  percentage: number;
  isKey: boolean;
  status: "Kunci Jawaban" | "Sangat Baik" | "Baik" | "Kurang Baik" | "Buruk (Tidak Dipilih)";
}

export interface ItemAnalysisResult {
  itemIndex: number; // 1-based index
  key: string;
  difficulty: {
    value: number;
    category: "Sulit" | "Sedang" | "Mudah";
  };
  discrimination: {
    value: number;
    category: "Jelek" | "Cukup" | "Baik" | "Sangat Baik";
    upperCorrect: number;
    lowerCorrect: number;
    groupSize: number;
  };
  validity: {
    value: number | null; // Pearson Correlation r_xy
    category: "Sangat Tinggi" | "Tinggi" | "Sedang" | "Rendah" | "Sangat Rendah";
    status: "Valid" | "Tidak Valid";
  };
  distractorAnalysis: {
    distractors: DistractorItem[];
  };
  overallStatus: "Diterima" | "Perlu Revisi" | "Ditolak";
}

export interface StudentResult {
  id: string;
  nama: string;
  jawaban: string[];
  totalCorrect: number;
  score: number;
  rank: number;
  status: "Lulus" | "Remedial";
}

/**
 * Perform complete test analysis.
 */
export function analyzeTest(
  students: Student[],
  keys: string[],
  optionsList: string[] = ["A", "B", "C", "D", "E"],
  passingScore: number = 60
): {
  summary: AnalysisSummary;
  itemAnalyses: ItemAnalysisResult[];
  studentResults: StudentResult[];
} {
  const N = students.length;
  const k = keys.length;

  if (N === 0 || k === 0) {
    return {
      summary: {
        totalStudents: 0,
        totalItems: 0,
        averageScore: 0,
        highestScore: 0,
        lowestScore: 0,
        medianScore: 0,
        standardDeviation: 0,
        reliabilityKR20: 0,
        reliabilityCategory: "Tidak Ada Data",
        passRate: 0,
        goodItemsCount: 0,
        averageCorrect: 0,
        standardDeviationCorrect: 0,
        reliabilityXY: 0,
        reliabilitySpearmanBrown: 0,
      },
      itemAnalyses: [],
      studentResults: [],
    };
  }

  // 1. Calculate each student's score
  const tempStudentResults = students.map((student) => {
    let correctCount = 0;
    for (let j = 0; j < k; j++) {
      const studAns = (student.jawaban[j] || "").trim().toUpperCase();
      const correctAns = (keys[j] || "").trim().toUpperCase();
      if (studAns === correctAns && correctAns !== "") {
        correctCount++;
      }
    }
    const score = (correctCount / k) * 100;
    return {
      id: student.id,
      nama: student.nama,
      jawaban: student.jawaban,
      totalCorrect: correctCount,
      score: score,
      rank: 1,
      status: (score >= passingScore ? "Lulus" : "Remedial") as "Lulus" | "Remedial",
    };
  });

  // Calculate ranks
  const sortedByScore = [...tempStudentResults].sort((a, b) => b.score - a.score);
  let currentRank = 1;
  const rankedStudents = sortedByScore.map((student, idx) => {
    if (idx > 0 && student.score < sortedByScore[idx - 1].score) {
      currentRank = idx + 1;
    }
    return {
      ...student,
      rank: currentRank,
    };
  });

  // Put them back in original order but with ranking updated
  const studentResults = tempStudentResults.map((candidate) => {
    const rankedVer = rankedStudents.find((rs) => rs.id === candidate.id)!;
    return rankedVer;
  });

  // Sort ranked students descending to perform upper/lower group discrimination
  const sortedStudentsDesc = [...studentResults].sort((a, b) => b.totalCorrect - a.totalCorrect);

  // Determine Upper/Lower group size (27%)
  // If fewer than 4 students, let's use 50% group size or min 1
  let groupSize = Math.round(0.27 * N);
  if (N <= 3) {
    groupSize = 1;
  } else if (groupSize < 1) {
    groupSize = 1;
  } else if (groupSize > Math.floor(N / 2)) {
    groupSize = Math.floor(N / 2);
  }

  const upperGroup = sortedStudentsDesc.slice(0, groupSize);
  const lowerGroup = sortedStudentsDesc.slice(sortedStudentsDesc.length - groupSize);

  // 2. Perform Item Analysis
  const itemAnalyses: ItemAnalysisResult[] = [];
  let p_q_sum = 0;

  for (let j = 0; j < k; j++) {
    const keyAns = (keys[j] || "").trim().toUpperCase();

    // Difficulty (P)
    let correctCount = 0;
    const optionCounts: { [key: string]: number } = {};
    optionsList.forEach((opt) => (optionCounts[opt] = 0));

    // Also track other options (like empty or unlisted)
    let blankCount = 0;

    students.forEach((stud) => {
      const ans = (stud.jawaban[j] || "").trim().toUpperCase();
      if (ans === keyAns && keyAns !== "") {
        correctCount++;
      }
      if (ans === "" || ans === "-") {
        blankCount++;
      } else if (optionCounts[ans] !== undefined) {
        optionCounts[ans]++;
      } else {
        // Fallback for custom or unlisted options
        optionCounts[ans] = (optionCounts[ans] || 0) + 1;
      }
    });

    const P = correctCount / N;
    const p_q = P * (1 - P);
    p_q_sum += p_q;

    let diffCategory: "Sulit" | "Sedang" | "Mudah" = "Sedang";
    if (P <= 0.30) diffCategory = "Sulit";
    else if (P >= 0.71) diffCategory = "Mudah";

    // Discrimination Index (D)
    let upperCorrect = 0;
    let lowerCorrect = 0;

    upperGroup.forEach((stud) => {
      const ans = (stud.jawaban[j] || "").trim().toUpperCase();
      if (ans === keyAns && keyAns !== "") {
        upperCorrect++;
      }
    });

    lowerGroup.forEach((stud) => {
      const ans = (stud.jawaban[j] || "").trim().toUpperCase();
      if (ans === keyAns && keyAns !== "") {
        lowerCorrect++;
      }
    });

    const D = (upperCorrect - lowerCorrect) / groupSize;
    let discCategory: "Jelek" | "Cukup" | "Baik" | "Sangat Baik" = "Jelek";
    if (D >= 0.70) discCategory = "Sangat Baik";
    else if (D >= 0.40) discCategory = "Baik";
    else if (D >= 0.20) discCategory = "Cukup";

    // Validity (Product Moment Correlation with Total Score)
    let sumX = 0;
    let sumY = 0;
    let sumX2 = 0;
    let sumY2 = 0;
    let sumXY = 0;

    students.forEach((stud) => {
      const ans = (stud.jawaban[j] || "").trim().toUpperCase();
      const x = (ans === keyAns && keyAns !== "") ? 1 : 0;
      const studResult = studentResults.find((sr) => sr.id === stud.id)!;
      const y = studResult.totalCorrect;

      sumX += x;
      sumY += y;
      sumX2 += x * x;
      sumY2 += y * y;
      sumXY += x * y;
    });

    const num = N * sumXY - sumX * sumY;
    const denom = Math.sqrt((N * sumX2 - sumX * sumX) * (N * sumY2 - sumY * sumY));
    
    let r_xy: number | null = null;
    if (denom !== 0) {
      r_xy = num / denom;
    }

    let valCategory: "Sangat Tinggi" | "Tinggi" | "Sedang" | "Rendah" | "Sangat Rendah" = "Sangat Rendah";
    let valStatus: "Valid" | "Tidak Valid" = "Tidak Valid";

    if (r_xy !== null) {
      const absR = r_xy; // Can be negative, but typically positive. Usually valid if positive & high
      if (absR >= 0.80) valCategory = "Sangat Tinggi";
      else if (absR >= 0.60) valCategory = "Tinggi";
      else if (absR >= 0.40) valCategory = "Sedang";
      else if (absR >= 0.20) valCategory = "Rendah";

      // Item validity status: standard threshold is r >= 0.30
      if (r_xy >= 0.30) {
        valStatus = "Valid";
      }
    }

    // Distractor Analysis
    const distractors: DistractorItem[] = optionsList.map((opt) => {
      const count = optionCounts[opt] || 0;
      const pct = (count / N) * 100;
      const isKey = opt === keyAns;
      
      let distStatus: DistractorItem["status"] = "Buruk (Tidak Dipilih)";
      if (isKey) {
        distStatus = "Kunci Jawaban";
      } else if (pct >= 10.0) {
        distStatus = "Sangat Baik";
      } else if (pct >= 5.0) {
        distStatus = "Baik";
      } else if (pct > 0.0) {
        distStatus = "Kurang Baik";
      }

      return {
        option: opt,
        count: count,
        percentage: pct,
        isKey: isKey,
        status: distStatus,
      };
    });

    // Overall Status
    let overallStatus: "Diterima" | "Perlu Revisi" | "Ditolak" = "Diterima";
    if (D < 0.20) {
      overallStatus = "Ditolak";
    } else if (D < 0.40 || valStatus === "Tidak Valid") {
      overallStatus = "Perlu Revisi";
    }

    itemAnalyses.push({
      itemIndex: j + 1,
      key: keyAns,
      difficulty: {
        value: P,
        category: diffCategory,
      },
      discrimination: {
        value: D,
        category: discCategory,
        upperCorrect: upperCorrect,
        lowerCorrect: lowerCorrect,
        groupSize: groupSize,
      },
      validity: {
        value: r_xy,
        category: valCategory,
        status: valStatus,
      },
      distractorAnalysis: {
        distractors: distractors,
      },
      overallStatus: overallStatus,
    });
  }

  // 3. Test Statistics (summary)
  const totalCorrectScores = studentResults.map((s) => s.totalCorrect);
  const sumScores = totalCorrectScores.reduce((acc, s) => acc + s, 0);
  const averageCorrect = sumScores / N;
  const averageScore = (averageCorrect / k) * 100;

  const highestScore = Math.max(...studentResults.map((s) => s.score));
  const lowestScore = Math.min(...studentResults.map((s) => s.score));

  // Median
  const sortedScores = [...studentResults].map((s) => s.score).sort((a, b) => a - b);
  let medianScore = 0;
  if (N > 0) {
    if (N % 2 === 0) {
      medianScore = (sortedScores[N / 2 - 1] + sortedScores[N / 2]) / 2;
    } else {
      medianScore = sortedScores[Math.floor(N / 2)];
    }
  }

  // Standard Deviation
  const avgCorrect = averageCorrect;
  const squaredDiffsSum = totalCorrectScores.reduce((acc, s) => acc + Math.pow(s - avgCorrect, 2), 0);
  const varianceScores = N > 0 ? squaredDiffsSum / N : 0;
  const stdDevCorrect = Math.sqrt(varianceScores);
  const standardDeviation = (stdDevCorrect / k) * 100;

  // Reliability KR-20
  // Formula: KR20 = [k / (k-1)] * [1 - (sum of p_j*q_j) / total_correct_variance]
  let KR20 = 0;
  if (k > 1 && varianceScores > 0) {
    KR20 = (k / (k - 1)) * (1 - p_q_sum / varianceScores);
    if (KR20 < 0) KR20 = 0; // Negative reliability indicates major noise or negative correlations
    if (KR20 > 1) KR20 = 1;
  }

  // Spearman-Brown split-half reliability
  const oddScores: number[] = [];
  const evenScores: number[] = [];
  const totalScores: number[] = [];

  students.forEach((student) => {
    let odd = 0;
    let even = 0;
    const studAnswers = student.jawaban || [];
    for (let j = 0; j < k; j++) {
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

  // Rata2 of Skor Total is already computed as averageCorrect above

  // Simpang Baku (sample standard dev of Skor Total)
  let varianceTotal = 0;
  if (N > 1) {
    const squaredDiffs = totalScores.reduce((acc, v) => acc + Math.pow(v - averageCorrect, 2), 0);
    varianceTotal = squaredDiffs / (N - 1);
  }
  const standardDeviationCorrect = Math.sqrt(varianceTotal);

  // KorelasiXY (Pearson between oddScores and evenScores)
  const meanOdd = oddScores.reduce((acc, v) => acc + v, 0) / N;
  const meanEven = evenScores.reduce((acc, v) => acc + v, 0) / N;
  
  let numCorr = 0;
  let denomOdd = 0;
  let denomEven = 0;
  for (let i = 0; i < N; i++) {
    const diffOdd = oddScores[i] - meanOdd;
    const diffEven = evenScores[i] - meanEven;
    numCorr += diffOdd * diffEven;
    denomOdd += diffOdd * diffOdd;
    denomEven += diffEven * diffEven;
  }
  let reliabilityXY = 0;
  if (denomOdd > 0 && denomEven > 0) {
    reliabilityXY = numCorr / Math.sqrt(denomOdd * denomEven);
  }

  // Reliabilitas Tes (Spearman-Brown)
  let reliabilitySpearmanBrown = 0;
  if (reliabilityXY !== 1) {
    reliabilitySpearmanBrown = (2 * reliabilityXY) / (1 + reliabilityXY);
  } else {
    reliabilitySpearmanBrown = 1;
  }
  if (reliabilitySpearmanBrown < 0) {
    reliabilitySpearmanBrown = 0;
  }

  let relCategory = "Sangat Rendah";
  if (reliabilitySpearmanBrown > 0.90) relCategory = "Sangat Tinggi";
  else if (reliabilitySpearmanBrown >= 0.80) relCategory = "Tinggi";
  else if (reliabilitySpearmanBrown >= 0.70) relCategory = "Cukup";
  else relCategory = "Perlu Revisi / Rendah";

  const passCount = studentResults.filter((s) => s.score >= passingScore).length;
  const passRate = (passCount / N) * 100;

  const goodItemsCount = itemAnalyses.filter((item) => item.overallStatus === "Diterima").length;

  return {
    summary: {
      totalStudents: N,
      totalItems: k,
      averageScore,
      highestScore,
      lowestScore,
      medianScore,
      standardDeviation,
      reliabilityKR20: KR20,
      reliabilityCategory: relCategory,
      passRate,
      goodItemsCount,
      averageCorrect,
      standardDeviationCorrect,
      reliabilityXY,
      reliabilitySpearmanBrown,
    },
    itemAnalyses,
    studentResults: studentResults,
  };
}
