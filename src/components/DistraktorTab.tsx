import React from "react";
import { ItemAnalysisResult } from "../utils";
import { Info, Sparkles } from "lucide-react";

interface DistraktorTabProps {
  itemAnalyses: ItemAnalysisResult[];
  optionsList: string[];
}

export function DistraktorTab({
  itemAnalyses,
  optionsList,
}: DistraktorTabProps) {
  // Compute overall statistics on distractors
  let totalDistractors = 0;
  let wellFunctioningCount = 0; // chosen by >= 5% of students

  itemAnalyses.forEach((item) => {
    item.distractorAnalysis.distractors.forEach((d) => {
      if (!d.isKey) {
        totalDistractors++;
        if (d.percentage >= 5.0) {
          wellFunctioningCount++;
        }
      }
    });
  });

  const functioningPercentage =
    totalDistractors > 0 ? (wellFunctioningCount / totalDistractors) * 100 : 0;

  return (
    <div className="space-y-6" id="distractor-tab">
      {/* Upper stats banner */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6" id="distractor-stats-grid">
        <div className="bg-white p-6 border border-[#E5E5E1] flex flex-col justify-between col-span-1 rounded-none">
          <div className="space-y-3">
            <span className="text-[10px] uppercase tracking-[0.2em] font-bold text-[#1A1A1A] opacity-50">Efisiensi Pengecoh</span>
            <span className="text-5xl font-serif italic text-[#1A1A1A] block">{functioningPercentage.toFixed(1)}%</span>
          </div>
          <span className="text-[11px] text-[#1A1A1A]/65 italic mt-3 border-t border-[#F0F0F0] pt-2">Distraktor Berfungsi Optimal</span>
        </div>

        <div className="bg-[#F5F5F0] p-6 border border-[#E5E5E1] col-span-2 text-sm text-[#1A1A1A] flex items-start space-x-3 rounded-none">
          <Info className="w-4 h-4 text-[#1A1A1A] shrink-0 mt-1" />
          <div className="space-y-1.5">
            <h5 className="font-bold uppercase tracking-wider text-xs">Kriteria Penilaian Pengecoh (Distraktor)</h5>
            <p className="text-[11px] leading-relaxed opacity-70">
              Opsi pengecoh dikatakan <strong className="font-bold">Berfungsi Baik</strong> jika dipilih oleh minimal <strong className="font-bold">5%</strong> dari total peserta ujian.
              Pengecoh yang dipilih kurang dari 5% (terutama 0%) diberi warna <span className="bg-rose-50 text-rose-700 font-mono px-1 border border-rose-200">merah / kuning</span> sebagai indikasi opsi tersebut tidak menarik (mati), dan direkomendasikan untuk direvisi.
            </p>
          </div>
        </div>
      </div>

      {/* Options Distribution Grid Matrix */}
      <div className="bg-white border border-[#E5E5E1] overflow-hidden rounded-none" id="distractor-table-card">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F5F5F0] text-[#1A1A1A]/50 font-bold text-[10px] uppercase tracking-widest border-b border-[#E5E5E1]">
                <th className="py-4 px-5 text-center w-24">No. Soal</th>
                <th className="py-4 px-3 text-center w-20">Kunci</th>
                {optionsList.map((opt) => (
                  <th key={opt} className="py-4 px-4 text-center">
                    Pilihan [{opt}]
                  </th>
                ))}
                <th className="py-4 px-5 text-left w-64">Keterangan / Diagnosa</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E5E1] text-xs">
              {itemAnalyses.map((item) => {
                const brokenOpts = item.distractorAnalysis.distractors
                  .filter((d) => !d.isKey && d.percentage < 5.0)
                  .map((d) => d.option);

                return (
                  <tr key={item.itemIndex} className="hover:bg-[#FDFCFB] transition-colors" id={`dist-row-${item.itemIndex}`}>
                    <td className="py-4 px-5 text-center font-mono font-bold text-[#1A1A1A]">
                      S{item.itemIndex}
                    </td>
                    <td className="py-4 px-4 text-center">
                      <span className="w-7 h-7 font-serif italic font-bold inline-flex items-center justify-center bg-[#1A1A1A] text-white border border-[#1A1A1A] text-sm">
                        {item.key}
                      </span>
                    </td>
                    {optionsList.map((opt) => {
                      const dInfo = item.distractorAnalysis.distractors.find((d) => d.option === opt);
                      if (!dInfo) {
                        return (
                          <td key={opt} className="py-4 px-4 text-center text-gray-300">
                            —
                          </td>
                        );
                      }

                      // Check highlighting statuses
                      let bgClass = "bg-transparent";
                      let textClass = "text-[#1A1A1A]";
                      let borderClass = "border-transparent";

                      if (dInfo.isKey) {
                        bgClass = "bg-emerald-50/20";
                        textClass = "text-emerald-800 font-bold";
                        borderClass = "border-emerald-100";
                      } else if (dInfo.percentage === 0) {
                        bgClass = "bg-rose-50/55";
                        textClass = "text-rose-700 font-bold";
                        borderClass = "border-rose-100";
                      } else if (dInfo.percentage < 5.0) {
                        bgClass = "bg-amber-50/50";
                        textClass = "text-amber-800 font-medium";
                        borderClass = "border-amber-100";
                      } else {
                        bgClass = "bg-[#F5F5F0]/30";
                        textClass = "text-[#1A1A1A] font-medium";
                      }

                      return (
                        <td key={opt} className={`py-4 px-4 text-center border-x border-[#E5E5E1] border-dashed ${bgClass}`} id={`row-${item.itemIndex}-opt-${opt}`}>
                          <div className={`text-xs ${textClass}`}>
                            <span className="text-sm block font-mono font-bold">{dInfo.count}</span>
                            <span className="text-[10px] font-mono opacity-60">{dInfo.percentage.toFixed(0)}%</span>
                          </div>
                        </td>
                      );
                    })}

                    {/* Simple summary diagnosis text */}
                    <td className="py-4 px-5 text-left text-[11px] leading-relaxed font-sans">
                      {brokenOpts.length > 0 ? (
                        <div className="text-rose-700 font-medium font-sans">
                          ⚠ Pengecoh <strong className="font-mono bg-rose-50 border border-rose-200 px-1">{brokenOpts.join(", ")}</strong> tidak berfungsi (&lt;5%).
                        </div>
                      ) : (
                        <div className="text-emerald-800 font-bold font-sans">
                          ✓ Semua pengecoh berfungsi optimal.
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
