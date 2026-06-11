import React, { useState } from "react";
import { StudentResult } from "../utils";
import { Search, ChevronDown, ChevronUp, Download, Plus, Trash2, Check, X } from "lucide-react";

interface SiswaTabProps {
  studentResults: StudentResult[];
  keys: string[];
  onDeleteStudent: (id: string) => void;
  onAddStudent: (name: string, answers: string[]) => void;
  optionsList: string[];
}

export function SiswaTab({
  studentResults,
  keys,
  onDeleteStudent,
  onAddStudent,
  optionsList,
}: SiswaTabProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [sortField, setSortField] = useState<"rank" | "nama" | "score">("rank");
  const [sortAsc, setSortAsc] = useState(true);

  // Modal or quick inline add form state
  const [showAddForm, setShowAddForm] = useState(false);
  const [newStudentName, setNewStudentName] = useState("");
  const [newStudentAnswers, setNewStudentAnswers] = useState<string[]>(
    Array(keys.length).fill(optionsList[0] || "A")
  );

  const handleSort = (field: "rank" | "nama" | "score") => {
    if (sortField === field) {
      setSortAsc(!sortAsc);
    } else {
      setSortField(field);
      setSortAsc(true);
    }
  };

  const handleCreateStudent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStudentName.trim()) return;
    onAddStudent(newStudentName.trim(), [...newStudentAnswers]);
    setNewStudentName("");
    setNewStudentAnswers(Array(keys.length).fill(optionsList[0] || "A"));
    setShowAddForm(false);
  };

  const handleAnswerChange = (itemIdx: number, val: string) => {
    const updated = [...newStudentAnswers];
    updated[itemIdx] = val;
    setNewStudentAnswers(updated);
  };

  // Filter and Sort students
  const filteredStudents = studentResults.filter((s) =>
    s.nama.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const sortedStudents = [...filteredStudents].sort((a, b) => {
    let result = 0;
    if (sortField === "rank") {
      result = a.rank - b.rank;
    } else if (sortField === "nama") {
      result = a.nama.localeCompare(b.nama);
    } else if (sortField === "score") {
      result = a.score - b.score;
    }
    return sortAsc ? result : -result;
  });

  // Identify Unggul and Asor groups based on original studentResults (27% top/bottom cutoff)
  const sortedByCorrect = [...studentResults].sort((a, b) => b.totalCorrect - a.totalCorrect);
  const totalStudents = studentResults.length;
  let groupSize = 0;
  if (totalStudents > 0) {
    groupSize = Math.round(0.27 * totalStudents);
    if (totalStudents <= 3) {
      groupSize = 1;
    } else if (groupSize < 1) {
      groupSize = 1;
    } else if (groupSize > Math.floor(totalStudents / 2)) {
      groupSize = Math.floor(totalStudents / 2);
    }
  }

  const unggulIds = new Set(sortedByCorrect.slice(0, groupSize).map((s) => s.id));
  const asorIds = new Set(sortedByCorrect.slice(sortedByCorrect.length - groupSize).map((s) => s.id));

  // Export results as CSV downloadable file
  const exportCSV = () => {
    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "Rank,Nama Siswa,Jawaban,Benar,Skor,Status\n";

    studentResults.forEach((s) => {
      const answersStr = s.jawaban.join(" ");
      csvContent += `${s.rank},"${s.nama}","${answersStr}",${s.totalCorrect},${s.score.toFixed(1)},${s.status}\n`;
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `lisisol_nilai_siswa_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6" id="siswa-tab-container">
      {/* Search and Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4" id="action-bar">
        {/* Search Input */}
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-3.5 h-4 w-4 text-[#1A1A1A]/40" />
          <input
            type="text"
            placeholder="Cari Nama Siswa..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-3 bg-white rounded-none border border-[#E5E5E1] text-xs uppercase tracking-wider focus:outline-none focus:border-[#1A1A1A] text-[#1A1A1A]"
          />
        </div>

        {/* Action Buttons */}
        <div className="flex items-center space-x-3" id="action-buttons">
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="flex items-center space-x-2 px-5 py-3 bg-[#1A1A1A] hover:bg-[#1A1A1A]/90 text-white font-bold text-[10px] uppercase tracking-[0.2em] transition-all cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Tambah Siswa</span>
          </button>
          <button
            onClick={exportCSV}
            className="flex items-center space-x-2 px-5 py-3 bg-white hover:bg-neutral-50 border border-[#E5E5E1] text-[#1A1A1A] font-bold text-[10px] uppercase tracking-[0.2em] transition-all cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download CSV</span>
          </button>
        </div>
      </div>

      {/* Inline Form Add Student */}
      {showAddForm && (
        <form
          onSubmit={handleCreateStudent}
          className="bg-[#F5F5F0] p-6 border border-[#E5E5E1] space-y-5"
          id="add-student-form"
        >
          <div className="flex items-baseline justify-between border-b border-[#E5E5E1] pb-3 mb-3">
            <h4 className="text-xs font-bold uppercase tracking-[0.20em] text-[#1A1A1A]">Lembar Jawaban Siswa Baru</h4>
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="text-[#1A1A1A]/50 hover:text-[#1A1A1A] text-[10px] uppercase tracking-widest font-bold"
            >
              Batal
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {/* Name input */}
            <div className="md:col-span-1 space-y-2">
              <label className="text-[10px] uppercase tracking-wider font-bold text-[#1A1A1A]/70 block">Nama Siswa</label>
              <input
                type="text"
                required
                placeholder="cth: Septriansyah"
                value={newStudentName}
                onChange={(e) => setNewStudentName(e.target.value)}
                className="w-full px-3 py-2 bg-white border border-[#E5E5E1] text-xs focus:outline-none focus:border-[#1A1A1A]"
              />
            </div>

            {/* Answer inputs per question */}
            <div className="md:col-span-3 space-y-2">
              <label className="text-[10px] uppercase tracking-wider font-bold text-[#1A1A1A]/70 block">Jawaban Tiap Butir Soal</label>
              <div className="flex flex-wrap gap-2 py-1 max-h-[140px] overflow-y-auto pr-2">
                {keys.map((_, index) => (
                  <div key={index} className="flex items-center bg-white border border-[#E5E5E1] py-1 px-2.5 text-xs font-mono">
                    <span className="font-bold text-[#1A1A1A]/40 mr-2">S{index + 1}</span>
                    <select
                      value={newStudentAnswers[index]}
                      onChange={(e) => handleAnswerChange(index, e.target.value)}
                      className="bg-transparent focus:outline-none font-bold text-[#1A1A1A] font-serif italic cursor-pointer"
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
          </div>

          <div className="flex justify-end pt-3 border-t border-[#E5E5E1]">
            <button
              type="submit"
              className="px-5 py-2.5 bg-[#1A1A1A] text-white font-bold text-[10px] uppercase tracking-[0.2em] hover:opacity-90 transition-all cursor-pointer"
            >
              Simpan Data Siswa
            </button>
          </div>
        </form>
      )}

      {/* Legend / Info Banner */}
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[10px] uppercase tracking-wider font-bold text-[#1A1A1A]/60 px-1 py-1">
        <span className="font-sans">Pengelompokan Siswa (27% Batas Atas/Bawah):</span>
        <div className="flex items-center space-x-2">
          <span className="w-3.5 h-3.5 bg-emerald-50 border border-emerald-250 inline-block"></span>
          <span>Kelompok Unggul (Atas)</span>
        </div>
        <div className="flex items-center space-x-2">
          <span className="w-3.5 h-3.5 bg-rose-50 border border-rose-250 inline-block"></span>
          <span>Kelompok Asor (Bawah)</span>
        </div>
        <div className="flex items-center space-x-2">
          <span className="w-3.5 h-3.5 bg-white border border-gray-200 inline-block"></span>
          <span>Kelompok Sedang</span>
        </div>
      </div>

      {/* Main Student Table */}
      <div className="bg-white border border-[#E5E5E1] overflow-hidden" id="student-table-card">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F5F5F0] text-[#1A1A1A]/50 font-bold text-[10px] uppercase tracking-widest border-b border-[#E5E5E1]">
                <th
                  onClick={() => handleSort("rank")}
                  className="py-4 px-5 cursor-pointer hover:bg-neutral-100 select-none transition-colors"
                >
                  <div className="flex items-center space-x-1">
                    <span>Rank</span>
                    {sortField === "rank" && (sortAsc ? <ChevronDown className="w-3.5 h-3.5 text-[#1A1A1A]" /> : <ChevronUp className="w-3.5 h-3.5 text-[#1A1A1A]" />)}
                  </div>
                </th>
                <th
                  onClick={() => handleSort("nama")}
                  className="py-4 px-5 cursor-pointer hover:bg-neutral-100 select-none transition-colors"
                >
                  <div className="flex items-center space-x-1">
                    <span>Nama Siswa</span>
                    {sortField === "nama" && (sortAsc ? <ChevronDown className="w-3.5 h-3.5 text-[#1A1A1A]" /> : <ChevronUp className="w-3.5 h-3.5 text-[#1A1A1A]" />)}
                  </div>
                </th>
                <th className="py-4 px-4 font-bold">Respon Siswa (S1 s/d S{keys.length})</th>
                <th className="py-4 px-4 text-center">Benar</th>
                <th
                  onClick={() => handleSort("score")}
                  className="py-4 px-4 text-center cursor-pointer hover:bg-neutral-100 select-none transition-colors"
                >
                  <div className="flex items-center justify-center space-x-1">
                    <span>Skor</span>
                    {sortField === "score" && (sortAsc ? <ChevronDown className="w-3.5 h-3.5 text-[#1A1A1A]" /> : <ChevronUp className="w-3.5 h-3.5 text-[#1A1A1A]" />)}
                  </div>
                </th>
                <th className="py-4 px-4 text-center">Status</th>
                <th className="py-4 px-5 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E5E1] text-xs">
              {sortedStudents.map((student, sIdx) => {
                const isUnggul = unggulIds.has(student.id);
                const isAsor = asorIds.has(student.id);
                
                let rowBg = "hover:bg-[#FDFCFB]";
                if (isUnggul) {
                  rowBg = "bg-emerald-50/15 hover:bg-emerald-50/25";
                } else if (isAsor) {
                  rowBg = "bg-rose-50/15 hover:bg-rose-50/25";
                }
                
                return (
                  <tr key={student.id} className={`transition-colors ${rowBg}`}>
                    <td className="py-4 px-5 font-mono text-[#1A1A1A]/50 font-bold">#{student.rank}</td>
                    <td className="py-4 px-5">
                      <div className="flex items-center gap-2">
                        <span className="font-serif font-black italic text-[#1A1A1A] text-sm">{student.nama}</span>
                        {isUnggul && (
                          <span className="inline-flex px-1.5 py-0.5 border border-emerald-250 bg-emerald-50 text-emerald-800 text-[8px] font-sans font-bold uppercase tracking-wider shrink-0">
                            Unggul
                          </span>
                        )}
                        {isAsor && (
                          <span className="inline-flex px-1.5 py-0.5 border border-rose-250 bg-rose-50 text-rose-800 text-[8px] font-sans font-bold uppercase tracking-wider shrink-0">
                            Asor
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-4 px-4 font-mono text-xs text-gray-500 tracking-wider">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {student.jawaban.map((ans, idx) => {
                          const correct = ans.trim().toUpperCase() === keys[idx]?.trim().toUpperCase();
                          return (
                            <span
                              key={idx}
                              title={`Soal ${idx + 1}: ${ans} (${correct ? "Benar" : `Salah, Kunci: ${keys[idx]}`})`}
                              className={`w-6 h-6 inline-flex items-center justify-center font-bold text-[10px] tracking-tight border ${
                                correct
                                  ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                                  : "bg-rose-50 text-rose-800 border-rose-200"
                              }`}
                            >
                              {ans || "-"}
                            </span>
                          );
                        })}
                      </div>
                    </td>
                    <td className="py-4 px-4 text-center font-mono font-bold text-[#1A1A1A]">
                      {student.totalCorrect} <span className="opacity-40">/</span> {keys.length}
                    </td>
                    <td className="py-4 px-4 text-center font-serif italic text-base font-normal text-[#1A1A1A]">
                      {student.score.toFixed(1)}
                    </td>
                    <td className="py-4 px-4 text-center">
                      <span
                        className={`inline-flex px-2 py-0.5 uppercase tracking-widest text-[9px] font-sans font-extrabold ${
                          student.status === "Lulus"
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-rose-100 text-rose-800"
                        }`}
                      >
                        {student.status}
                      </span>
                    </td>
                    <td className="py-4 px-5 text-center">
                      <button
                        onClick={() => onDeleteStudent(student.id)}
                        title="Hapus siswa"
                        className="p-1.5 text-rose-700 hover:bg-rose-50 border border-transparent hover:border-rose-100 transition-colors inline-flex items-center cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })}

              {sortedStudents.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-[#1A1A1A]/40 uppercase tracking-widest text-xs font-bold">
                    {searchTerm ? "Tidak ada nama siswa yang cocok." : "Belum ada data siswa. Silka paste atau tambah manual."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
