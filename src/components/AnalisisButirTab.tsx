import React from "react";
import { ItemAnalysisResult } from "../utils";
import { ArrowUpRight, HelpCircle } from "lucide-react";

interface AnalisisButirTabProps {
  itemAnalyses: ItemAnalysisResult[];
  onSelectItem: (itemIdx: number) => void;
}

export function AnalisisButirTab({
  itemAnalyses,
  onSelectItem,
}: AnalisisButirTabProps) {
  return (
    <div className="space-y-6" id="analisis-butir-tab">
      {/* Informative description banner */}
      <div className="bg-[#F5F5F0] border border-[#E5E5E1] p-6 text-sm text-[#1A1A1A] rounded-none" id="info-banner">
        <div className="flex items-baseline space-x-3">
          <HelpCircle className="w-4 h-4 text-[#1A1A1A] shrink-0" />
          <div className="space-y-1.5">
            <p className="font-bold uppercase tracking-wider text-xs">Panduan Analisis Klasik (Classical Test Theory)</p>
            <p className="text-[11px] text-[#1A1A1A]/70 leading-relaxed font-sans font-medium">
              Halaman ini menampilkan rekapitulasi data kekuatan empiris butir soal. Klasifikasi kelayakan dinilai secara otomatis:
              <strong className="text-[#1A1A1A] font-extrabold mx-1">Diterima</strong> bila daya pembeda ≥ 0.40 dan valid,
              <strong className="text-[#1A1A1A] font-extrabold mx-1">Perlu Revisi</strong> jika korelasi marginal (D: 0.20 - 0.39), dan
              <strong className="text-[#1A1A1A] font-extrabold mx-1 text-rose-700">Ditolak</strong> bila daya pembeda di bawah batas &lt; 0.20. Klik butir baris untuk melihat rincian dan rekomendasi perbaikan.
            </p>
          </div>
        </div>
      </div>

      {/* Item Analysis Recapitulation Table */}
      <div className="bg-white border border-[#E5E5E1] overflow-hidden rounded-none" id="analysis-recap-table-card">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F5F5F0] text-[#1A1A1A]/50 font-bold text-[10px] uppercase tracking-widest border-b border-[#E5E5E1]">
                <th className="py-4 px-5 text-center">No. Soal</th>
                <th className="py-4 px-4 text-center">Kunci</th>
                <th className="py-4 px-4 text-center">Indeks Kesukaran (P)</th>
                <th className="py-4 px-4 text-center">Klasifikasi</th>
                <th className="py-4 px-4 text-center">Daya Pembeda (D)</th>
                <th className="py-4 px-4 text-center">Klasifikasi</th>
                <th className="py-4 px-4 text-center">Validitas (r_xy)</th>
                <th className="py-4 px-4 text-center">Status</th>
                <th className="py-4 px-4 text-center">Kelayakan</th>
                <th className="py-4 px-5 text-center">Rincian</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E5E1] text-xs">
              {itemAnalyses.map((item) => {
                // Get row highlighting or status badges
                let statusBadge = "bg-emerald-50 text-emerald-800 border-emerald-200";
                if (item.overallStatus === "Ditolak") {
                  statusBadge = "bg-rose-50 text-rose-800 border-rose-200";
                } else if (item.overallStatus === "Perlu Revisi") {
                  statusBadge = "bg-amber-50 text-amber-800 border-amber-200";
                }

                // Get difficulty category color
                let diffBadge = "text-amber-800 bg-amber-50/50 border-amber-200";
                if (item.difficulty.category === "Mudah") {
                  diffBadge = "text-emerald-800 bg-emerald-50/50 border-emerald-200";
                } else if (item.difficulty.category === "Sulit") {
                  diffBadge = "text-rose-800 bg-rose-50/40 border-rose-200";
                }

                // Get discrimination category color
                let discBadge = "text-rose-700 bg-rose-50/40 border-rose-200";
                if (item.discrimination.category === "Sangat Baik") {
                  discBadge = "text-[#1A1A1A] bg-[#F5F5F0] border-[#E5E5E1] font-bold";
                } else if (item.discrimination.category === "Baik") {
                  discBadge = "text-emerald-800 bg-emerald-50/40 border-emerald-200";
                } else if (item.discrimination.category === "Cukup") {
                  discBadge = "text-amber-800 bg-amber-50/40 border-amber-200";
                }

                // Get validity status color
                const validBadge =
                  item.validity.status === "Valid"
                    ? "text-emerald-800 bg-emerald-50/50 border-emerald-200"
                    : "text-rose-800 bg-rose-50/40 border-rose-200";

                return (
                  <tr
                    key={item.itemIndex}
                    onClick={() => onSelectItem(item.itemIndex)}
                    className="hover:bg-[#FDFCFB] transition-colors cursor-pointer group"
                    id={`analysis-row-${item.itemIndex}`}
                  >
                    <td className="py-4 px-5 text-center font-mono font-bold text-[#1A1A1A]">
                      S{item.itemIndex}
                    </td>
                    <td className="py-4 px-4 text-center font-serif italic text-base font-bold text-[#1A1A1A]">
                      {item.key}
                    </td>
                    <td className="py-4 px-4 text-center font-mono text-sm text-[#1A1A1A]">
                      {item.difficulty.value.toFixed(2)}
                    </td>
                    <td className="py-4 px-4 text-center">
                      <span className={`inline-flex px-2 py-0.5 rounded-none text-[9px] uppercase tracking-wider font-extrabold border ${diffBadge}`}>
                        {item.difficulty.category}
                      </span>
                    </td>
                    <td className="py-4 px-4 text-center font-mono text-sm text-[#1A1A1A]">
                      {item.discrimination.value.toFixed(2)}
                    </td>
                    <td className="py-4 px-4 text-center">
                      <span className={`inline-flex px-2 py-0.5 rounded-none text-[9px] uppercase tracking-wider font-extrabold border ${discBadge}`}>
                        {item.discrimination.category}
                      </span>
                    </td>
                    <td className="py-4 px-4 text-center font-mono text-sm text-[#1A1A1A]">
                      {item.validity.value === null ? "—" : item.validity.value.toFixed(3)}
                    </td>
                    <td className="py-4 px-4 text-center">
                      <span className={`inline-flex px-2 py-0.5 rounded-none text-[9px] uppercase tracking-wider font-extrabold border ${validBadge}`}>
                        {item.validity.status}
                      </span>
                    </td>
                    <td className="py-4 px-4 text-center">
                      <span className={`inline-flex px-3 py-1 rounded-none text-[9px] uppercase tracking-widest font-sans font-extrabold border ${statusBadge}`}>
                        {item.overallStatus}
                      </span>
                    </td>
                    <td className="py-4 px-5 text-center">
                      <span className="p-1 px-2 inline-flex items-center justify-center bg-white text-[#1A1A1A]/50 border border-[#E5E5E1] font-mono text-[9px] uppercase tracking-wider group-hover:bg-[#1A1A1A] group-hover:text-white group-hover:border-[#1A1A1A] transition-colors">
                        Review <ArrowUpRight className="w-3 h-3 ml-1" />
                      </span>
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
