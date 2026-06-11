import React from "react";
import { ItemAnalysisResult } from "../utils";
import { Lightbulb, ArrowLeft, ArrowRight, CheckCircle, AlertCircle, BadgeInfo, RefreshCw, Check } from "lucide-react";

interface DetailButirTabProps {
  itemAnalyses: ItemAnalysisResult[];
  selectedItemIndex: number;
  onSetSelectedItemIndex: (idx: number) => void;
}

function getLocalRecommendation(item: ItemAnalysisResult) {
  const difficulty = item.difficulty;
  const discrimination = item.discrimination;
  const validity = item.validity;
  const distractorAnalysis = item.distractorAnalysis;

  const diagnosis = `Butir soal nomor ${item.itemIndex} memiliki tingkat kesukaran ${difficulty.category} (P = ${difficulty.value.toFixed(2)}) dan daya pembeda ${discrimination.category} (D = ${discrimination.value.toFixed(2)}). Validitas item ini dinilai ${validity.category} (${validity.value === null ? "tidak dapat dihitung" : `r = ${validity.value.toFixed(2)}`}).`;

  let action = "";
  if (discrimination.value < 0.20) {
    action = "Tolak atau rekonstruksi ulang butir soal secara mendasar. Daya pembeda sangat rendah menunjukkan soal tidak mampu membedakan siswa kelompok atas dan bawah.";
  } else if (difficulty.value > 0.85) {
    action = "Soal terlalu mudah. Tambahkan opsi jawaban yang lebih plausibel atau tingkatkan kedalaman kognitif stimulus soal.";
  } else if (difficulty.value < 0.15) {
    action = "Soal terlalu sulit. Sederhanakan bahasa atau pastikan materi yang ditanyakan sudah diajarkan sesuai dengan kurikulum.";
  } else {
    action = "Pertahankan butir soal. Lakukan penyempurnaan kecil pada pengecoh yang kurang efisien.";
  }

  const deadDistractors = distractorAnalysis.distractors
    .filter((d: any) => !d.isKey && d.percentage < 5.0)
    .map((d: any) => d.option);

  let suggestedOptionRewrites = `Distraktor yang kurang berfungsi (dipilih < 5% siswa): ${deadDistractors.length > 0 ? deadDistractors.join(", ") : "Tidak ada"}. `;
  if (deadDistractors.length > 0) {
    suggestedOptionRewrites += `Disarankan untuk merombak opsi (${deadDistractors.join(", ")}) agar menjadi lebih menarik bagi siswa yang tidak menguasai materi.`;
  } else {
    suggestedOptionRewrites += "Pertahankan semua opsi jawaban karena fungsi distraktor sudah optimal.";
  }

  return { diagnosis, action, suggestedOptionRewrites };
}

export function DetailButirTab({
  itemAnalyses,
  selectedItemIndex,
  onSetSelectedItemIndex,
}: DetailButirTabProps) {
  const currentItem = itemAnalyses.find((item) => item.itemIndex === selectedItemIndex);

  const prevItem = () => {
    if (selectedItemIndex > 1) {
      onSetSelectedItemIndex(selectedItemIndex - 1);
    }
  };

  const nextItem = () => {
    if (selectedItemIndex < itemAnalyses.length) {
      onSetSelectedItemIndex(selectedItemIndex + 1);
    }
  };

  if (!currentItem) {
    return (
      <div className="p-12 text-center bg-white border border-[#E5E5E1] text-[#1A1A1A]/40 uppercase tracking-wider text-xs">
        Silakan pilih butir soal dari tab 'Analisis Butir' untuk melihat rincian lengkap soal.
      </div>
    );
  }

  const rec = getLocalRecommendation(currentItem);

  // Visual badges coloring
  const statusColors = {
    Diterima: {
      bg: "bg-emerald-50 text-emerald-800 border-emerald-200",
      desc: "Butir soal ini dinilai berkualitas tinggi sesuai kaidah statistika klasik dan sangat disarankan untuk disimpan di dalam instrumen utama.",
    },
    "Perlu Revisi": {
      bg: "bg-amber-50 text-amber-800 border-amber-200",
      desc: "Butir soal memerlukan penyempurnaan parsial, misalnya merombak opsi distraktor yang mati atau memodifikasi tata kata kalimat soal.",
    },
    Ditolak: {
      bg: "bg-rose-50 text-rose-800 border-rose-200",
      desc: "Butir soal gagal membedakan tingkat penguasaan kelompok peserta didik. Sangat disarankan untuk direkondisi total atau diganti.",
    },
  };

  const curStatus = statusColors[currentItem.overallStatus];

  return (
    <div className="space-y-6" id="detail-butir-tab-container">
      {/* Selector Heading with Next/Prev buttons */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-[#F5F5F0] p-4 border border-[#E5E5E1] rounded-none" id="detail-selector">
        <div className="flex items-center space-x-3">
          <label className="text-[10px] uppercase tracking-widest font-bold text-[#1A1A1A]/60">Pilih Soal:</label>
          <select
            value={selectedItemIndex}
            onChange={(e) => onSetSelectedItemIndex(Number(e.target.value))}
            className="bg-white border border-[#E5E5E1] text-[#1A1A1A] text-xs font-bold rounded-none px-4 py-2 focus:border-[#1A1A1A] focus:outline-none font-mono"
          >
            {itemAnalyses.map((item) => (
              <option key={item.itemIndex} value={item.itemIndex}>
                Soal Nomor {item.itemIndex}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center space-x-1.5">
          <button
            onClick={prevItem}
            disabled={selectedItemIndex <= 1}
            className="p-2 bg-white hover:bg-neutral-50 disabled:opacity-30 disabled:cursor-not-allowed text-[#1A1A1A] border border-[#E5E5E1] transition-all cursor-pointer"
            title="Soal Sebelumnya"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
          </button>
          <span className="text-[10px] font-mono text-[#1A1A1A]/75 font-bold bg-white py-1.5 px-3 border border-[#E5E5E1]">
            {selectedItemIndex} / {itemAnalyses.length}
          </span>
          <button
            onClick={nextItem}
            disabled={selectedItemIndex >= itemAnalyses.length}
            className="p-2 bg-white hover:bg-neutral-50 disabled:opacity-30 disabled:cursor-not-allowed text-[#1A1A1A] border border-[#E5E5E1] transition-all cursor-pointer"
            title="Soal Selanjutnya"
          >
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8" id="detail-row">
        {/* Left Column: Classical Statistics & Options Distribution Card */}
        <div className="space-y-6" id="classical-stats-card">
          <div className="bg-white p-8 border border-[#E5E5E1] rounded-none space-y-6">
            <div className="flex items-baseline justify-between border-b border-[#E5E5E1] pb-3">
              <h4 className="text-xs uppercase tracking-[0.2em] font-bold text-[#1A1A1A]">Analisis Statistika Klasik</h4>
              <span className={`px-2.5 py-0.5 text-[9px] uppercase tracking-wider font-extrabold border ${curStatus.bg}`}>
                {currentItem.overallStatus}
              </span>
            </div>

            {/* Micro descriptor of status */}
            <p className="text-[11px] text-[#1A1A1A]/70 leading-relaxed bg-[#F5F5F0] p-4 border border-[#E5E5E1] font-sans font-medium">
              {curStatus.desc}
            </p>

            {/* Metrics List */}
            <div className="grid grid-cols-3 gap-4 text-center">
              {/* Difficulty */}
              <div className="bg-[#F5F5F0]/50 p-4 border border-[#E5E5E1] space-y-1.5">
                <span className="text-[9px] font-bold uppercase tracking-wider text-[#1A1A1A]/50 block">Kesukaran</span>
                <div className="text-2xl font-serif italic text-[#1A1A1A] font-bold">{currentItem.difficulty.value.toFixed(2)}</div>
                <span className="text-[9px] px-1.5 py-0.5 bg-neutral-150 text-[#1A1A1A] font-mono border border-[#E5E5E1] font-bold">
                  {currentItem.difficulty.category}
                </span>
              </div>

              {/* Discrimination */}
              <div className="bg-[#F5F5F0]/50 p-4 border border-[#E5E5E1] space-y-1.5">
                <span className="text-[9px] font-bold uppercase tracking-wider text-[#1A1A1A]/50 block">Pembeda</span>
                <div className="text-2xl font-serif italic text-[#1A1A1A] font-bold">{currentItem.discrimination.value.toFixed(2)}</div>
                <span className="text-[9px] px-1.5 py-0.5 bg-neutral-150 text-[#1A1A1A] font-mono border border-[#E5E5E1] font-bold">
                  {currentItem.discrimination.category}
                </span>
              </div>

              {/* Validity */}
              <div className="bg-[#F5F5F0]/50 p-4 border border-[#E5E5E1] space-y-1.5">
                <span className="text-[9px] font-bold uppercase tracking-wider text-[#1A1A1A]/50 block">Korelasi r_xy</span>
                <div className="text-2xl font-serif italic text-[#1A1A1A] font-bold">
                  {currentItem.validity.value === null ? "—" : currentItem.validity.value.toFixed(2)}
                </div>
                <span className={`text-[9px] px-1.5 py-0.5 font-bold border ${
                  currentItem.validity.status === "Valid" ? "bg-emerald-50 text-emerald-800 border-emerald-250" : "bg-rose-50 text-rose-850 border-rose-200"
                }`}>
                  {currentItem.validity.status}
                </span>
              </div>
            </div>

            {/* Upper and Lower groups distribution details */}
            <div className="bg-[#F5F5F0]/60 p-4 border border-[#E5E5E1] space-y-2.5" id="upper-lower-box">
              <h5 className="text-[10px] font-extrabold text-[#1A1A1A] uppercase tracking-wider">Metode Kelompok Ekstrim (Top vs Bottom 27%):</h5>
              <div className="flex justify-between text-xs" id="extremes-comparison">
                <div className="space-y-0.5">
                  <span className="text-[10px] text-[#1A1A1A]/55 uppercase tracking-wide block font-mono">Benar Kelompok Atas</span>
                  <span className="text-sm font-bold text-[#1A1A1A]">
                    {currentItem.discrimination.upperCorrect} <span className="text-[10px] font-normal text-gray-400">dari {currentItem.discrimination.groupSize} siswa</span>
                  </span>
                </div>
                <div className="text-right space-y-0.5">
                  <span className="text-[10px] text-[#1A1A1A]/55 uppercase tracking-wide block font-mono">Benar Kelompok Bawah</span>
                  <span className="text-sm font-bold text-[#1A1A1A]">
                    {currentItem.discrimination.lowerCorrect} <span className="text-[10px] font-normal text-gray-400">dari {currentItem.discrimination.groupSize} siswa</span>
                  </span>
                </div>
              </div>
              <div className="text-[10px] text-[#1A1A1A]/40 pt-2 border-t border-dashed border-[#E5E5E1]">
                Daya pembeda dihitung dengan D = (BA - BB) / Kelompok. Empiris D = {currentItem.discrimination.value.toFixed(2)}
              </div>
            </div>

            {/* Answer selections bar chart */}
            <div className="space-y-4" id="selection-bars-box">
              <h5 className="text-[10px] font-extrabold text-[#1A1A1A] uppercase tracking-wider">Frekuensi Distraktor & Pilihan Opsi:</h5>
              <div className="space-y-3">
                {currentItem.distractorAnalysis.distractors.map((dist) => {
                  return (
                    <div key={dist.option} className="space-y-1.5" id={`choice-${dist.option}`}>
                      <div className="flex justify-between text-xs font-mono">
                        <span className="flex items-center space-x-2 font-bold text-[#1A1A1A]">
                          <span className={`w-5 h-5 flex items-center justify-center font-serif italic text-xs ${
                            dist.isKey ? "bg-[#1A1A1A] text-white font-bold" : "bg-neutral-100 text-neutral-500"
                          }`}>
                            {dist.option}
                          </span>
                          <span className="font-sans text-[11px] font-bold">Opsi {dist.option} {dist.isKey && <span className="text-emerald-700 text-[10px] font-bold">— Kunci</span>}</span>
                        </span>
                        <span className="text-[#1A1A1A] font-bold text-[11px]">{dist.count} Siswa ({dist.percentage.toFixed(0)}%)</span>
                      </div>
                      <div className="w-full bg-[#F5F5F0] h-3 border border-[#E5E5E1]">
                        <div
                          className={`h-full transition-all duration-300 ${
                            dist.isKey ? "bg-[#1A1A1A]" : dist.percentage >= 5.0 ? "bg-[#1A1A1A] opacity-60" : "bg-rose-500"
                          }`}
                          style={{ width: `${dist.percentage}%` }}
                        ></div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Rekomendasi Perbaikan */}
        <div className="space-y-6" id="recommendations-card">
          <div className="bg-[#1A1A1A] text-white p-8 border border-[#1A1A1A] flex flex-col justify-between min-h-[450px]">
            {/* Inner Content */}
            <div className="space-y-6" id="rec-main-content">
              <div className="flex items-center justify-between border-b border-white/10 pb-4" id="rec-header">
                <div className="flex items-center space-x-2">
                  <Lightbulb className="w-4 h-4 text-amber-300 fill-amber-300" />
                  <span className="text-xs font-bold uppercase tracking-[0.2em] text-white">Rekomendasi Perbaikan</span>
                </div>
                <span className="text-[9px] font-bold bg-white/15 py-0.5 px-2 text-amber-300 flex items-center space-x-1 uppercase tracking-wider">
                  <Check className="w-3 h-3 text-emerald-400" />
                  <span>Analisis Sistem</span>
                </span>
              </div>

              {/* Output display */}
              <div className="space-y-5 text-xs text-slate-300" id="rec-output-display">
                {/* Diagnosis */}
                <div className="space-y-1.5">
                  <h5 className="font-bold text-amber-300 flex items-center space-x-1.5 uppercase tracking-wider text-[10px]">
                    <BadgeInfo className="w-3.5 h-3.5 shrink-0" />
                    <span>Diagnosis Pedagogis & Evaluasi Soal</span>
                  </h5>
                  <p className="leading-relaxed bg-white/5 p-4 border border-white/5 text-[11px] whitespace-pre-wrap font-sans text-neutral-300">
                    {rec.diagnosis}
                  </p>
                </div>

                {/* Recommended Action */}
                <div className="space-y-1.5">
                  <h5 className="font-bold text-emerald-400 flex items-center space-x-1.5 uppercase tracking-wider text-[10px]">
                    <CheckCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>Rekomendasi Tindakan</span>
                  </h5>
                  <p className="leading-relaxed bg-white/5 p-4 border border-white/5 text-[11px] whitespace-pre-wrap font-sans text-neutral-300">
                    {rec.action}
                  </p>
                </div>

                {/* Suggested Option Rewrites or Guidelines */}
                <div className="space-y-1.5">
                  <h5 className="font-bold text-[#A78BFA] flex items-center space-x-1.5 uppercase tracking-wider text-[10px]">
                    <RefreshCw className="w-3.5 h-3.5 shrink-0" />
                    <span>Usulan Revisi Pengecoh</span>
                  </h5>
                  <p className="leading-relaxed bg-white/5 p-4 border border-white/5 font-mono text-[10px] text-slate-300 whitespace-pre-wrap">
                    {rec.suggestedOptionRewrites}
                  </p>
                </div>
              </div>
            </div>

            {/* Bottom Actions */}
            <div className="pt-4 border-t border-white/10 mt-6 flex items-center justify-between text-neutral-400 font-mono text-[9px]" id="rec-footer-actions">
              <span>SISTEM EVALUASI INSTAN</span>
              <span className="text-neutral-500">Kalkulasi Lokal Aktif</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
