import React from "react";
import { AnalysisSummary, ItemAnalysisResult } from "../utils";
import { Award, BookOpen, Users, BrainCircuit, CheckCircle2, AlertCircle } from "lucide-react";

interface DashboardTabProps {
  summary: AnalysisSummary;
  itemAnalyses: ItemAnalysisResult[];
  passingScore: number;
  studentResultScores: number[];
  kelas?: string;
  mataPelajaran?: string;
  guruNama?: string;
}

export function DashboardTab({
  summary,
  itemAnalyses,
  passingScore,
  studentResultScores,
  kelas,
  mataPelajaran,
  guruNama,
}: DashboardTabProps) {
  // Compute score intervals for distribution chart [0-40, 41-60, 61-80, 81-100]
  const intervals = [
    { label: "0 - 49 (Sangat Kurang)", count: 0, color: "bg-[#1A1A1A] opacity-40" },
    { label: "50 - 69 (Cukup)", count: 0, color: "bg-[#1A1A1A] opacity-60" },
    { label: "70 - 84 (Baik)", count: 0, color: "bg-[#1A1A1A] opacity-80" },
    { label: "85 - 100 (Sangat Baik)", count: 0, color: "bg-[#1A1A1A]" },
  ];

  studentResultScores.forEach((score) => {
    if (score < 50) intervals[0].count++;
    else if (score < 70) intervals[1].count++;
    else if (score < 85) intervals[2].count++;
    else intervals[3].count++;
  });

  const maxIntervalCount = Math.max(...intervals.map((i) => i.count), 1);

  // Compute Difficulty breakdown
  const diffCounts = { Mudah: 0, Sedang: 0, Sulit: 0 };
  itemAnalyses.forEach((item) => {
    diffCounts[item.difficulty.category]++;
  });

  // Compute Discrimination breakdown
  const discCounts = { "Sangat Baik": 0, Baik: 0, Cukup: 0, Jelek: 0 };
  itemAnalyses.forEach((item) => {
    discCounts[item.discrimination.category]++;
  });

  // Compute Validity breakdown
  const validCounts = { Valid: 0, "Tidak Valid": 0 };
  itemAnalyses.forEach((item) => {
    validCounts[item.validity.status]++;
  });

  return (
    <div className="space-y-8" id="dashboard-tab">
      {/* 0. Minimalist Class & Subject Report Metadata Header */}
      <div className="bg-[#F5F5F0] border border-[#E5E5E1] p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-6" id="dashboard-meta-header">
        <div>
          <span className="text-[9px] uppercase tracking-[0.25em] font-mono text-gray-500 block animate-pulse">✓ Lembar Laporan Evaluasi Terkalkulasi</span>
          <h2 className="text-2xl font-serif italic text-[#1A1A1A] mt-1 font-bold">{mataPelajaran || "Kimia Organik"}</h2>
        </div>
        <div className="grid grid-cols-2 md:flex md:items-center md:gap-8 gap-4 text-xs font-mono">
          <div>
            <span className="text-[9px] uppercase tracking-wider text-[#1A1A1A]/40 block mb-0.5">Tingkat Kelas</span>
            <span className="font-bold text-[#1A1A1A] text-xs font-sans uppercase tracking-wider">{kelas || "Kelas XI MIPA 1"}</span>
          </div>
          <div className="md:border-l md:border-[#E5E5E1] md:pl-6">
            <span className="text-[9px] uppercase tracking-wider text-[#1A1A1A]/40 block mb-0.5">Pendidik Utama</span>
            <span className="font-bold text-[#1A1A1A] text-xs font-sans uppercase tracking-wider">{guruNama || "Drs. Septriansyah"}</span>
          </div>
          <div className="md:border-l md:border-[#E5E5E1] md:pl-6 col-span-2 md:col-span-1">
            <span className="text-[9px] uppercase tracking-wider text-[#1A1A1A]/40 block mb-0.5 font-mono">KKM Dinamis</span>
            <span className="font-bold text-[#1A1A1A] text-xs font-sans uppercase tracking-wider">&ge; {passingScore} Poin</span>
          </div>
        </div>
      </div>

      {/* Editorial Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6" id="stats-grid">
        {/* Card 1 */}
        <div className="bg-white p-6 border border-[#E5E5E1] flex flex-col justify-between" id="stat-card-students">
          <div className="space-y-3">
            <p className="text-[10px] uppercase tracking-[0.2em] font-bold text-[#1A1A1A] opacity-50">Total Peserta</p>
            <h3 className="text-5xl font-serif italic font-normal text-[#1A1A1A]">{summary.totalStudents}</h3>
          </div>
          <p className="text-[11px] text-[#1A1A1A]/65 italic mt-4 border-t border-[#F0F0F0] pt-2">Siswa berpartisipasi aktif</p>
        </div>

        {/* Card 2 */}
        <div className="bg-white p-6 border border-[#E5E5E1] flex flex-col justify-between" id="stat-card-items">
          <div className="space-y-3">
            <p className="text-[10px] uppercase tracking-[0.2em] font-bold text-[#1A1A1A] opacity-50">Butir Evaluasi</p>
            <h3 className="text-5xl font-serif italic font-normal text-[#1A1A1A]">{summary.totalItems}</h3>
          </div>
          <p className="text-[11px] text-[#1A1A1A]/65 italic mt-4 border-t border-[#F0F0F0] pt-2">Butir pilihan ganda</p>
        </div>

        {/* Card 3 */}
        <div className="bg-white p-6 border border-[#E5E5E1] flex flex-col justify-between" id="stat-card-avg">
          <div className="space-y-3">
            <p className="text-[10px] uppercase tracking-[0.2em] font-bold text-[#1A1A1A] opacity-50">Rerata Skor</p>
            <h3 className="text-5xl font-serif italic font-normal text-[#1A1A1A]">{summary.averageScore.toFixed(1)}</h3>
          </div>
          <p className="text-[11px] text-[#1A1A1A]/65 italic mt-4 border-t border-[#F0F0F0] pt-2">KKM kelulusan dinamis: {passingScore}</p>
        </div>

        {/* Card 4 */}
        <div className="bg-white p-6 border border-[#E5E5E1] flex flex-col justify-between" id="stat-card-reliability">
          <div className="space-y-3">
            <p className="text-[10px] uppercase tracking-[0.2em] font-bold text-[#1A1A1A] opacity-50">Kandungan Reliabilitas</p>
            <div className="flex items-baseline justify-between border-b border-[#F0F0F0] pb-2">
              <h3 className="text-5xl font-serif italic font-normal text-[#1A1A1A]">
                {summary.reliabilitySpearmanBrown.toFixed(2).replace('.', ',')}
              </h3>
              <span className={`text-[9px] px-2 py-0.5 uppercase tracking-widest font-sans font-extrabold ${
                summary.reliabilitySpearmanBrown >= 0.70 ? "bg-emerald-100 text-emerald-800" : "bg-rose-100 text-rose-800"
              }`}>
                {summary.reliabilityCategory}
              </span>
            </div>

            {/* Split-Half Stats List */}
            <div className="space-y-1.5 font-mono text-[10px] text-[#1A1A1A]/70 pt-1">
              <div className="flex justify-between">
                <span className="font-sans">Rata2 (Mean):</span>
                <span className="font-bold text-[#1A1A1A]">{summary.averageCorrect.toFixed(2).replace('.', ',')}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-sans">Simpang Baku (SD):</span>
                <span className="font-bold text-[#1A1A1A]">{summary.standardDeviationCorrect.toFixed(2).replace('.', ',')}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-sans">KorelasiXY (r_xy):</span>
                <span className="font-bold text-[#1A1A1A]">{summary.reliabilityXY.toFixed(2).replace('.', ',')}</span>
              </div>
              <div className="flex justify-between border-t border-dashed border-[#E5E5E1] pt-1 mt-1 font-sans text-xs">
                <span className="font-bold text-[#1A1A1A]">Reliabilitas Tes:</span>
                <span className="font-bold text-[#1A1A1A]">{summary.reliabilitySpearmanBrown.toFixed(2).replace('.', ',')}</span>
              </div>
            </div>
          </div>
          <div className="mt-3 border-t border-[#F0F0F0] pt-2 flex items-center justify-between text-[9px] text-gray-400 font-bold uppercase tracking-wider">
            <span>Metode Belah Dua (Spearman-Brown)</span>
          </div>
        </div>
      </div>

      {/* Advanced Descriptive Statistic Details */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8" id="details-row">
        {/* Interactive Descriptive Stats Box */}
        <div className="lg:col-span-1 bg-white p-8 border border-[#E5E5E1]" id="descriptive-stats">
          <h4 className="text-xs uppercase tracking-[0.25em] font-bold text-[#1A1A1A] mb-6 pb-2 border-b border-[#E5E5E1]">Statistik Deskriptif</h4>
          <div className="space-y-4 font-mono text-sm text-[#1A1A1A]" id="stats-pairs">
            <div className="flex justify-between items-center py-1.5 border-b border-dashed border-[#E5E5E1]">
              <span className="text-[11px] uppercase tracking-wider text-[#1A1A1A]/60 font-sans font-bold">Skor Tertinggi</span>
              <span className="font-bold font-serif italic text-base">{summary.highestScore.toFixed(1)}</span>
            </div>
            <div className="flex justify-between items-center py-1.5 border-b border-dashed border-[#E5E5E1]">
              <span className="text-[11px] uppercase tracking-wider text-[#1A1A1A]/60 font-sans font-bold">Skor Terendah</span>
              <span className="font-bold font-serif italic text-base">{summary.lowestScore.toFixed(1)}</span>
            </div>
            <div className="flex justify-between items-center py-1.5 border-b border-dashed border-[#E5E5E1]">
              <span className="text-[11px] uppercase tracking-wider text-[#1A1A1A]/60 font-sans font-bold">Skor Tengah (Median)</span>
              <span className="font-bold font-serif italic text-base">{summary.medianScore.toFixed(1)}</span>
            </div>
            <div className="flex justify-between items-center py-1.5 border-b border-dashed border-[#E5E5E1]">
              <span className="text-[11px] uppercase tracking-wider text-[#1A1A1A]/60 font-sans font-bold">Standar Deviasi</span>
              <span className="font-bold font-serif italic text-base">{summary.standardDeviation.toFixed(2)}</span>
            </div>
            <div className="flex justify-between items-center py-1.5 border-b border-dashed border-[#E5E5E1]">
              <span className="text-[11px] uppercase tracking-wider text-[#1A1A1A]/60 font-sans font-bold">Tingkat Kelulusan</span>
              <div className="text-right">
                <span className="font-bold text-emerald-700 text-sm font-sans">{summary.passRate.toFixed(1)}%</span>
                <span className="text-[9px] text-[#1A1A1A]/50 block font-sans">capai KKM</span>
              </div>
            </div>
            <div className="flex justify-between items-center py-1.5">
              <span className="text-[11px] uppercase tracking-wider text-[#1A1A1A]/60 font-sans font-bold">Soal Layak (Acuan)</span>
              <div className="text-right">
                <span className="font-bold text-[#1A1A1A] font-sans text-sm">{summary.goodItemsCount} / {summary.totalItems}</span>
                <span className="text-[9px] text-[#1A1A1A]/50 block font-sans">{((summary.goodItemsCount / Math.max(summary.totalItems, 1)) * 100).toFixed(0)}% kelayakan</span>
              </div>
            </div>
          </div>
        </div>

        {/* Dynamic Graphic Dashboard */}
        <div className="lg:col-span-2 bg-white p-8 border border-[#E5E5E1] space-y-6" id="visualization-space">
          {/* Header */}
          <div>
            <h4 className="text-xs uppercase tracking-[0.25em] font-bold text-[#1A1A1A]">Penyebaran Frekuensi Nilai</h4>
            <p className="text-xs text-[#1A1A1A]/60 italic mt-1">Grafik pembagian nilai menurut rentang pencapaian siswa</p>
          </div>

          {/* Value distribution visualization */}
          <div className="space-y-5" id="distribution-bars">
            {intervals.map((interval, i) => {
              const percentage = (interval.count / Math.max(summary.totalStudents, 1)) * 100;
              const widthPerc = (interval.count / maxIntervalCount) * 100;
              return (
                <div key={i} className="space-y-1.5" id={`interval-${i}`}>
                  <div className="flex justify-between text-xs font-mono">
                    <span className="text-[#1A1A1A]/70 uppercase tracking-wider">{interval.label}</span>
                    <span className="text-[#1A1A1A] font-bold">{interval.count} siswa ({percentage.toFixed(1)}%)</span>
                  </div>
                  <div className="w-full bg-[#F5F5F0] h-4 rounded-none border border-[#E5E5E1] overflow-hidden">
                    <div
                      className={`h-full transition-all duration-500 ${interval.color}`}
                      style={{ width: `${widthPerc}%` }}
                    ></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Breakdown Indices Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8" id="indices-row">
        {/* Difficulty breakdown */}
        <div className="bg-white p-8 border border-[#E5E5E1] space-y-5" id="difficulty-grid-item">
          <div>
            <h4 className="text-xs uppercase tracking-[0.2em] font-bold text-[#1A1A1A]">Klasifikasi Kesukaran Soal</h4>
            <p className="text-xs text-[#1A1A1A]/60 italic mt-1">Rentang parameter empiris indeks p-nilai</p>
          </div>
          <div className="space-y-4" id="diff-list">
            {[
              { label: "Mudah (P 0.71 - 1.00)", count: diffCounts.Mudah, color: "bg-[#1A1A1A]/40", text: "text-[#1A1A1A]" },
              { label: "Sedang (P 0.31 - 0.70)", count: diffCounts.Sedang, color: "bg-[#1A1A1A]/70", text: "text-[#1A1A1A] font-bold" },
              { label: "Sulit (P 0.00 - 0.30)", count: diffCounts.Sulit, color: "bg-[#1A1A1A]", text: "text-[#1A1A1A] font-extrabold" },
            ].map((d, index) => {
              const perc = (d.count / Math.max(summary.totalItems, 1)) * 100;
              return (
                <div key={index} className="space-y-1">
                  <div className="flex justify-between items-center text-xs font-mono">
                    <span className="text-[#1A1A1A]/70">{d.label}</span>
                    <span className={`${d.text}`}>{d.count} Soal ({perc.toFixed(0)}%)</span>
                  </div>
                  <div className="w-full bg-[#F5F5F0] h-2 rounded-none">
                    <div className={`h-full ${d.color}`} style={{ width: `${perc}%` }}></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Discrimination levels */}
        <div className="bg-white p-8 border border-[#E5E5E1] space-y-5" id="discrimination-grid-item">
          <div>
            <h4 className="text-xs uppercase tracking-[0.2em] font-bold text-[#1A1A1A]">Klasifikasi Daya Pembeda</h4>
            <p className="text-xs text-[#1A1A1A]/60 italic mt-1">Keupayaan memisah kumpulan pintar & lemah</p>
          </div>
          <div className="space-y-4" id="disc-list">
            {[
              { label: "Sangat Baik (D ≥ 0.70)", count: discCounts["Sangat Baik"], color: "bg-[#1A1A1A]", text: "text-[#1A1A1A]" },
              { label: "Baik (D 0.40 - 0.69)", count: discCounts.Baik, color: "bg-[#1A1A1A]/70", text: "text-[#1A1A1A]" },
              { label: "Cukup (D 0.20 - 0.39)", count: discCounts.Cukup, color: "bg-[#1A1A1A]/45", text: "text-[#1A1A1A]" },
              { label: "Jelek (D < 0.20)", count: discCounts.Jelek, color: "bg-rose-500", text: "text-rose-700 font-bold" },
            ].map((d, index) => {
              const perc = (d.count / Math.max(summary.totalItems, 1)) * 100;
              return (
                <div key={index} className="space-y-1">
                  <div className="flex justify-between items-center text-xs font-mono">
                    <span className="text-[#1A1A1A]/70">{d.label}</span>
                    <span className={`${d.text}`}>{d.count} Soal ({perc.toFixed(0)}%)</span>
                  </div>
                  <div className="w-full bg-[#F5F5F0] h-2 rounded-none">
                    <div className={`h-full ${d.color}`} style={{ width: `${perc}%` }}></div>
                   </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Item Validity */}
        <div className="bg-white p-8 border border-[#E5E5E1] space-y-5" id="validity-grid-item">
          <div>
            <h4 className="text-xs uppercase tracking-[0.2em] font-bold text-[#1A1A1A]">Audit Validitas Korelasi</h4>
            <p className="text-xs text-[#1A1A1A]/60 italic mt-1">Kesesuaian korelasi produk-momen r ≥ 0.30</p>
          </div>
          <div className="flex flex-col justify-center space-y-3 h-[130px]" id="validity-capsules">
            {/* Valid Column */}
            <div className="flex items-center justify-between p-4 bg-[#F5F5F0] border border-[#E5E5E1]">
              <div className="flex items-center space-x-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                <span className="text-xs font-bold uppercase tracking-wider text-[#1A1A1A]">Valid</span>
              </div>
              <span className="text-base font-serif italic font-bold text-[#1A1A1A]">
                {validCounts.Valid} Soal ({((validCounts.Valid / Math.max(summary.totalItems, 1)) * 100).toFixed(0)}%)
              </span>
            </div>

            {/* Invalid Column */}
            <div className="flex items-center justify-between p-4 bg-rose-50/50 border border-rose-200">
              <div className="flex items-center space-x-2">
                <AlertCircle className="w-4 h-4 text-rose-755" />
                <span className="text-xs font-bold uppercase tracking-wider text-rose-800">Tidak Valid</span>
              </div>
              <span className="text-base font-serif italic font-bold text-rose-700">
                {validCounts["Tidak Valid"]} Soal ({((validCounts["Tidak Valid"] / Math.max(summary.totalItems, 1)) * 100).toFixed(0)}%)
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
