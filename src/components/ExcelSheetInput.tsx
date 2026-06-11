import React, { useRef, useState } from "react";
import { Student } from "../utils";
import { 
  FileSpreadsheet, 
  Plus, 
  Trash2, 
  UserPlus, 
  Layers, 
  SlidersHorizontal,
  Bookmark,
  GraduationCap
} from "lucide-react";

interface ExcelSheetInputProps {
  students: Student[];
  onSetStudents: (students: Student[]) => void;
  keys: string[];
  onSetKeys: (keys: string[]) => void;
  optionsList: string[];
  kelas: string;
  onSetKelas: (val: string) => void;
  mataPelajaran: string;
  onSetMataPelajaran: (val: string) => void;
  guruNama: string;
  onSetGuruNama: (val: string) => void;
  passingScore: number;
  onSetPassingScore: (val: number) => void;
}

export function ExcelSheetInput({
  students,
  onSetStudents,
  keys,
  onSetKeys,
  optionsList,
  kelas,
  onSetKelas,
  mataPelajaran,
  onSetMataPelajaran,
  guruNama,
  onSetGuruNama,
  passingScore,
  onSetPassingScore,
}: ExcelSheetInputProps) {
  const [localJmlSoal, setLocalJmlSoal] = useState<number>(keys.length);
  const [localJmlSiswa, setLocalJmlSiswa] = useState<number>(students.length);
  const [focusedCell, setFocusedCell] = useState<{ r: number; c: number } | null>(null);

  // Sync state targets
  const handleApplyDimensions = () => {
    // 1. Adjust questions count
    let updatedKeys = [...keys];
    if (localJmlSoal > keys.length) {
      // Add blank default answer key options "A"
      const diff = localJmlSoal - keys.length;
      for (let i = 0; i < diff; i++) {
        updatedKeys.push("A");
      }
    } else if (localJmlSoal < keys.length) {
      updatedKeys = keys.slice(0, localJmlSoal);
    }
    onSetKeys(updatedKeys);

    // 2. Adjust students list size
    let updatedStudents = [...students];
    if (localJmlSiswa > students.length) {
      const diff = localJmlSiswa - students.length;
      for (let i = 0; i < diff; i++) {
        updatedStudents.push({
          id: `new_stud_${Date.now()}_${i}`,
          nama: `Siswa Baru ${students.length + i + 1}`,
          jawaban: Array(localJmlSoal).fill("A"),
        });
      }
    } else if (localJmlSiswa < students.length) {
      updatedStudents = students.slice(0, localJmlSiswa);
    }

    // Adjust each student's response array to match new questions count
    updatedStudents = updatedStudents.map((stud) => {
      let answers = [...stud.jawaban];
      if (answers.length < localJmlSoal) {
        answers = [...answers, ...Array(localJmlSoal - answers.length).fill("A")];
      } else if (answers.length > localJmlSoal) {
        answers = answers.slice(0, localJmlSoal);
      }
      return {
        ...stud,
        jawaban: answers,
      };
    });

    onSetStudents(updatedStudents);
  };

  // Add one manual student row on the spreadsheet
  const handleAddNewRow = () => {
    const updated = [
      ...students,
      {
        id: `s_sheet_${Date.now()}`,
        nama: `Siswa ${students.length + 1}`,
        jawaban: Array(keys.length).fill("A"),
      },
    ];
    onSetStudents(updated);
    setLocalJmlSiswa(updated.length);
  };

  // Delete specific student index
  const handleDeleteRow = (index: number) => {
    const updated = students.filter((_, idx) => idx !== index);
    onSetStudents(updated);
    setLocalJmlSiswa(updated.length);
  };

  const focusAndSelect = (id: string) => {
    const el = document.getElementById(id) as HTMLInputElement | null;
    if (el) {
      el.focus();
      el.select();
    }
  };

  // Toggle or edit student's answers in cell
  const handleCellChange = (studentIdx: number, questionIdx: number, val: string) => {
    const upper = val.toUpperCase();
    let char = "-";
    
    if (upper.length > 0) {
      const lastChar = upper.slice(-1);
      if (optionsList.includes(lastChar) || lastChar === "-") {
        char = lastChar;
      } else {
        return; // ignore invalid inputs
      }
    } else {
      char = "-";
    }

    const updated = [...students];
    const originalAnswers = [...updated[studentIdx].jawaban];
    originalAnswers[questionIdx] = char;
    updated[studentIdx] = {
      ...updated[studentIdx],
      jawaban: originalAnswers,
    };
    onSetStudents(updated);
  };

  // Edit student name directly inside cell
  const handleStudentNameChange = (studentIdx: number, val: string) => {
    const updated = [...students];
    updated[studentIdx] = {
      ...updated[studentIdx],
      nama: val,
    };
    onSetStudents(updated);
  };

  // Edit keys directly in the grid
  const handleKeyCellChange = (idx: number, val: string) => {
    const upper = val.toUpperCase();
    let char = "A";

    if (upper.length > 0) {
      const lastChar = upper.slice(-1);
      if (optionsList.includes(lastChar)) {
        char = lastChar;
      } else {
        return; // ignore invalid inputs
      }
    } else {
      char = "A";
    }

    const updated = [...keys];
    updated[idx] = char;
    onSetKeys(updated);
  };

  const handleCellKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, r: number, c: number) => {
    if (e.key === "ArrowUp") {
      e.preventDefault();
      if (r > 0) {
        focusAndSelect(`cell-input-${r - 1}-${c}`);
      } else {
        focusAndSelect(`key-input-${c}`);
      }
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (r < students.length - 1) {
        focusAndSelect(`cell-input-${r + 1}-${c}`);
      }
    } else if (e.key === "ArrowLeft") {
      const input = e.currentTarget;
      if (input.selectionStart === 0 && input.selectionEnd === 0) {
        e.preventDefault();
        if (c > 0) {
          focusAndSelect(`cell-input-${r}-${c - 1}`);
        } else {
          focusAndSelect(`student-name-${r}`);
        }
      }
    } else if (e.key === "ArrowRight") {
      const input = e.currentTarget;
      if (input.selectionStart === input.value.length && input.selectionEnd === input.value.length) {
        e.preventDefault();
        if (c < keys.length - 1) {
          focusAndSelect(`cell-input-${r}-${c + 1}`);
        }
      }
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (r < students.length - 1) {
        focusAndSelect(`cell-input-${r + 1}-${c}`);
      }
    } else if (e.key === "Tab") {
      if (!e.shiftKey) {
        if (c < keys.length - 1) {
          e.preventDefault();
          focusAndSelect(`cell-input-${r}-${c + 1}`);
        } else if (r < students.length - 1) {
          e.preventDefault();
          focusAndSelect(`student-name-${r + 1}`);
        }
      } else {
        if (c > 0) {
          e.preventDefault();
          focusAndSelect(`cell-input-${r}-${c - 1}`);
        } else {
          e.preventDefault();
          focusAndSelect(`student-name-${r}`);
        }
      }
    }
  };

  const handleKeyKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, c: number) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (students.length > 0) {
        focusAndSelect(`cell-input-0-${c}`);
      }
    } else if (e.key === "ArrowLeft") {
      const input = e.currentTarget;
      if (input.selectionStart === 0 && input.selectionEnd === 0) {
        e.preventDefault();
        if (c > 0) {
          focusAndSelect(`key-input-${c - 1}`);
        }
      }
    } else if (e.key === "ArrowRight") {
      const input = e.currentTarget;
      if (input.selectionStart === input.value.length && input.selectionEnd === input.value.length) {
        e.preventDefault();
        if (c < keys.length - 1) {
          focusAndSelect(`key-input-${c + 1}`);
        }
      }
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (students.length > 0) {
        focusAndSelect(`cell-input-0-${c}`);
      }
    } else if (e.key === "Tab") {
      if (!e.shiftKey) {
        if (c < keys.length - 1) {
          e.preventDefault();
          focusAndSelect(`key-input-${c + 1}`);
        }
      } else {
        if (c > 0) {
          e.preventDefault();
          focusAndSelect(`key-input-${c - 1}`);
        }
      }
    }
  };

  const handleStudentNameKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, r: number) => {
    if (e.key === "ArrowUp") {
      e.preventDefault();
      if (r > 0) {
        focusAndSelect(`student-name-${r - 1}`);
      }
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (r < students.length - 1) {
        focusAndSelect(`student-name-${r + 1}`);
      }
    } else if (e.key === "ArrowRight") {
      const input = e.currentTarget;
      if (input.selectionStart === input.value.length && input.selectionEnd === input.value.length) {
        e.preventDefault();
        if (keys.length > 0) {
          focusAndSelect(`cell-input-${r}-0`);
        }
      }
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (r < students.length - 1) {
        focusAndSelect(`student-name-${r + 1}`);
      }
    } else if (e.key === "Tab") {
      if (!e.shiftKey) {
        if (keys.length > 0) {
          e.preventDefault();
          focusAndSelect(`cell-input-${r}-0`);
        }
      } else {
        if (r > 0 && keys.length > 0) {
          e.preventDefault();
          focusAndSelect(`cell-input-${r - 1}-${keys.length - 1}`);
        }
      }
    }
  };

  return (
    <div className="space-y-8" id="excel-sheet-panel">
      {/* 1. SETUP BAR GURU */}
      <div className="bg-[#F5F5F0] border border-[#E5E5E1] p-6 text-[#1A1A1A] space-y-6">
        <div className="flex items-center space-x-2 border-b border-[#E5E5E1] pb-3">
          <GraduationCap className="w-5 h-5 text-[#1A1A1A]" />
          <h3 className="text-xs font-bold uppercase tracking-[0.25em]">Dashboard Pengaturan Guru</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Metadata Name and Subject */}
          <div className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-[10px] uppercase tracking-wider font-extrabold text-[#1A1A1A]/60">Nama Pendidik (Guru)</label>
              <input
                type="text"
                value={guruNama}
                onChange={(e) => onSetGuruNama(e.target.value)}
                placeholder="cth: Drs. Septriansyah"
                className="w-full px-4 py-2.5 bg-white border border-[#E5E5E1] text-xs font-bold font-serif italic text-[#1A1A1A] focus:border-[#1A1A1A] focus:outline-none"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-[10px] uppercase tracking-wider font-extrabold text-[#1A1A1A]/60">Nama Mata Pelajaran</label>
              <input
                type="text"
                value={mataPelajaran}
                onChange={(e) => onSetMataPelajaran(e.target.value)}
                placeholder="cth: Kimia"
                className="w-full px-4 py-2.5 bg-white border border-[#E5E5E1] text-xs font-serif italic font-bold text-[#1A1A1A] focus:border-[#1A1A1A] focus:outline-none"
              />
            </div>
          </div>

          {/* Grade Class and passing score */}
          <div className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-[10px] uppercase tracking-wider font-extrabold text-[#1A1A1A]/60">Nama Tingkat Kelas</label>
              <input
                type="text"
                value={kelas}
                onChange={(e) => onSetKelas(e.target.value)}
                placeholder="cth: Kelas XI-MIPA"
                className="w-full px-4 py-2.5 bg-white border border-[#E5E5E1] text-xs font-serif italic font-bold text-[#1A1A1A] focus:border-[#1A1A1A] focus:outline-none"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-[10px] uppercase tracking-wider font-extrabold text-[#1A1A1A]/60">Standar Kelulusan (KKM)</label>
              <input
                type="number"
                min={40}
                max={95}
                value={passingScore}
                onChange={(e) => onSetPassingScore(Number(e.target.value))}
                className="w-full px-4 py-2.5 bg-white border border-[#E5E5E1] text-xs font-mono font-bold text-[#1A1A1A] focus:border-[#1A1A1A] focus:outline-none"
              />
            </div>
          </div>

          {/* Sheet dimension custom targets */}
          <div className="bg-white p-5 border border-[#E5E5E1] space-y-4">
            <span className="text-[10px] uppercase tracking-wider font-bold text-[#1A1A1A]/50 block">Perencanaan Alokasi Lembar</span>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <span className="text-[9px] uppercase tracking-widest text-[#1A1A1A]/60 block font-mono">Jumlah Soal</span>
                <input
                  type="number"
                  min="1"
                  max="100"
                  value={localJmlSoal}
                  onChange={(e) => setLocalJmlSoal(Math.max(1, Number(e.target.value)))}
                  className="w-full p-2 bg-[#F5F5F0] border border-[#E5E5E1] text-xs font-mono font-bold text-[#1A1A1A] focus:bg-white"
                />
              </div>
              <div className="space-y-1">
                <span className="text-[9px] uppercase tracking-widest text-[#1A1A1A]/60 block font-mono">Jumlah Siswa</span>
                <input
                  type="number"
                  min="1"
                  max="200"
                  value={localJmlSiswa}
                  onChange={(e) => setLocalJmlSiswa(Math.max(1, Number(e.target.value)))}
                  className="w-full p-2 bg-[#F5F5F0] border border-[#E5E5E1] text-xs font-mono font-bold text-[#1A1A1A] focus:bg-white"
                />
              </div>
            </div>

            <button
              onClick={handleApplyDimensions}
              type="button"
              className="w-full py-2 bg-[#1A1A1A] hover:bg-[#1A1A1A]/90 text-white font-bold text-[10px] uppercase tracking-[0.2em] transition-all cursor-pointer"
            >
              Ubah Desain Kotak Sheet
            </button>
          </div>
        </div>
      </div>

      {/* 2. EXCEL-LIKE INTERACTIVE GRID */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-white p-3 border border-[#E5E5E1]">
          <div className="flex items-center space-x-2 text-[#1A1A1A]">
            <FileSpreadsheet className="w-4 h-4 text-[#1A1A1A]" />
            <span className="text-[10px] uppercase tracking-[0.25em] font-bold">LISISOL Spreadsheet Ledger</span>
            <span className="text-[9px] font-mono px-2 py-0.5 bg-[#F5F5F0] border border-[#E5E5E1] text-[#1A1A1A]/50">
              {students.length} Baris × {keys.length} Kolom
            </span>
          </div>

          <div className="flex items-center space-x-2">
            <button
              type="button"
              onClick={handleAddNewRow}
              className="flex items-center space-x-1.5 px-3 py-1.5 bg-[#1A1A1A] hover:opacity-90 text-white font-extrabold text-[9px] uppercase tracking-widest transition-all cursor-pointer"
            >
              <Plus className="w-3 h-3" />
              <span>Tambah Baris Siswa</span>
            </button>
            <button
              type="button"
              onClick={() => {
                if (students.length > 0) {
                  const s = [...students];
                  s.pop();
                  onSetStudents(s);
                  setLocalJmlSiswa(s.length);
                }
              }}
              className="flex items-center space-x-1.5 px-3 py-1.5 bg-white border border-[#E5E5E1] text-rose-700 hover:bg-rose-50 font-extrabold text-[9px] uppercase tracking-widest transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Hapus Baris Terakhir</span>
            </button>
          </div>
        </div>

        <div className="bg-white border border-[#E5E5E1] overflow-hidden" id="sheet-container">
          <div className="overflow-x-auto max-w-full">
            <table className="w-full text-left border-collapse select-none min-w-[800px]">
              <thead>
                {/* Excel Letter Indexes (A, B, C...) */}
                <tr className="bg-[#FAF9F5] border-b border-[#E5E5E1] divide-x divide-[#E5E5E1]">
                  <th className="py-2 px-3 text-center w-14 font-mono text-[9px] text-[#1A1A1A]/40 uppercase tracking-widest font-extrabold bg-[#F5F5F0]">No/ID</th>
                  <th className="py-2 px-4 font-mono text-[9px] text-[#1A1A1A]/40 uppercase tracking-widest font-extrabold min-w-[180px] bg-[#F5F5F0]">Kolom [Nama Siswa (Direct Edit)]</th>
                  {keys.map((_, idx) => (
                    <th key={idx} className="py-2 px-1 text-center font-mono text-[9px] text-[#1A1A1A]/40 font-extrabold w-12 bg-[#F5F5F0]">
                      {String.fromCharCode(65 + (idx % 26))}{idx >= 26 ? Math.floor(idx / 26) : ""}
                    </th>
                  ))}
                  <th className="py-2 px-3 w-16 bg-[#F5F5F0]"></th>
                </tr>

                {/* Subheader Column Names */}
                <tr className="bg-[#F5F5F0]/50 border-b border-[#E5E5E1] divide-x divide-[#E5E5E1]">
                  <th className="py-2.5 px-3 text-center text-[10px] font-mono text-gray-400 font-normal">Excel</th>
                  <th className="py-2.5 px-4 text-[10px] font-bold uppercase tracking-wider text-[#1A1A1A]/60">Siswa / Peserta</th>
                  {keys.map((_, idx) => (
                    <th key={idx} className="py-2.5 px-1 text-center text-[10px] font-mono font-bold text-[#1A1A1A]/60">
                      S{idx + 1}
                    </th>
                  ))}
                  <th className="py-2.5 px-3"></th>
                </tr>

                {/* ANSWER KEY ROW - Editable directly inside spreadsheet */}
                <tr className="bg-[#1A1A1A] border-b border-[#1A1A1A] divide-x divide-charcoal-700 text-white">
                  <td className="py-3 px-3 text-center font-mono font-bold text-[9px] text-amber-300">KEY</td>
                  <td className="py-3 px-4 font-bold text-[10px] uppercase tracking-widest text-[#FDFCFB]/85">Kunci Jawaban Guru:</td>
                  {keys.map((kVal, idx) => (
                    <td key={idx} className="py-1 px-1 bg-[#222222]">
                      <input
                        id={`key-input-${idx}`}
                        type="text"
                        value={kVal}
                        onChange={(e) => handleKeyCellChange(idx, e.target.value)}
                        onKeyDown={(e) => handleKeyKeyDown(e, idx)}
                        onFocus={(e) => e.currentTarget.select()}
                        className="w-full text-center bg-transparent border-none text-xs font-serif font-black italic uppercase text-amber-300 focus:outline-none"
                        maxLength={1}
                        placeholder="A"
                      />
                    </td>
                  ))}
                  <td className="py-3 px-3"></td>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#E5E5E1] text-xs font-mono">
                {students.map((student, sIdx) => (
                  <tr 
                    key={student.id} 
                    className="hover:bg-[#FDFCFB]/50 transition-colors divide-x divide-[#E5E5E1]"
                    id={`sheet-row-${sIdx}`}
                  >
                    {/* Index */}
                    <td className="py-2.5 px-3 text-center font-mono text-[10px] text-gray-400 font-bold bg-[#F5F5F0]/30">
                      {sIdx + 1}
                    </td>

                    {/* Student Name */}
                    <td className="py-1 px-2">
                      <input
                        id={`student-name-${sIdx}`}
                        type="text"
                        value={student.nama}
                        onChange={(e) => handleStudentNameChange(sIdx, e.target.value)}
                        onKeyDown={(e) => handleStudentNameKeyDown(e, sIdx)}
                        onFocus={(e) => e.currentTarget.select()}
                        className="w-full px-2 py-1.5 bg-transparent border-none font-serif font-black italic text-sm text-[#1A1A1A] hover:bg-neutral-50 focus:bg-white focus:ring-1 focus:ring-[#1A1A1A] focus:outline-none"
                        placeholder="Nama Siswa"
                      />
                    </td>

                    {/* Question answers grids */}
                    {student.jawaban.map((ans, qIdx) => {
                      const isFocused = focusedCell && focusedCell.r === sIdx && focusedCell.c === qIdx;
                      const correct = ans.trim().toUpperCase() === keys[qIdx]?.trim().toUpperCase();

                      return (
                        <td 
                          key={qIdx} 
                          className={`p-1 text-center transition-colors ${
                            isFocused 
                              ? "bg-amber-50" 
                              : correct 
                                ? "bg-emerald-50/15" 
                                : "bg-rose-50/15"
                          }`}
                        >
                          <input
                            id={`cell-input-${sIdx}-${qIdx}`}
                            type="text"
                            value={ans || ""}
                            onChange={(e) => handleCellChange(sIdx, qIdx, e.target.value)}
                            onKeyDown={(e) => handleCellKeyDown(e, sIdx, qIdx)}
                            onFocus={(e) => {
                              setFocusedCell({ r: sIdx, c: qIdx });
                              e.currentTarget.select();
                            }}
                            onBlur={() => setFocusedCell(null)}
                            className={`w-full text-center bg-transparent border-none text-xs font-serif italic text-[#1A1A1A] py-1 select-all font-bold focus:outline-none ${
                              correct ? "text-emerald-800" : "text-rose-800"
                            }`}
                            placeholder="-"
                            maxLength={1}
                          />
                        </td>
                      );
                    })}

                    {/* Action Deletions Column */}
                    <td className="py-1 px-2.5 text-center bg-[#F5F5F0]/10">
                      <button
                        onClick={() => handleDeleteRow(sIdx)}
                        title="Hapus baris siswa"
                        className="p-1 px-1.5 text-rose-700 hover:bg-rose-50 border border-transparent rounded-none transition-colors inline-block cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}

                {students.length === 0 && (
                  <tr>
                    <td colSpan={keys.length + 3} className="py-10 text-center text-gray-400 font-bold uppercase tracking-widest text-xs bg-[#FAF9F5]">
                      Belum ada baris siswa. Silakan klik "Tambah Baris Siswa" di toolbar spreadsheet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between text-[11px] text-[#1A1A1A]/50 bg-[#F5F5F0] p-4 border border-[#E5E5E1] gap-2">
          <div className="flex items-center space-x-2 font-mono">
            <span className="w-3 h-3 bg-emerald-50 border border-emerald-250 inline-block"></span>
            <span>Hijau = Jawaban Benar</span>
            <span className="w-3 h-3 bg-rose-50 border border-rose-200 inline-block ml-3"></span>
            <span>Merah = Jawaban Salah</span>
          </div>
          <div className="font-sans italic">
            Tips: Gunakan keyboard Anda (A, B, C, D, E, atau -) untuk mengedit beruntun dengan cepat.
          </div>
        </div>
      </div>
    </div>
  );
}
