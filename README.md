# LISISOL - Platform Analisis Butir Soal (Classical Test Theory)

<div align="center">
  <h3><b>LISISOL</b> • Sistem Analisis Butir Soal & Kualitas Evaluasi Pembelajaran Instan</h3>
  <p>Platform lokal, cepat, dan luring-first untuk membantu guru menganalisis efektivitas butir soal evaluasi secara objektif menggunakan Teori Tes Klasik (Classical Test Theory).</p>
</div>

---

## 🚀 Fitur Utama

1. **Spreadsheet Interaktif ala Excel**:
   - Pengeditan langsung data nama dan jawaban siswa.
   - Navigasi sel menggunakan keyboard (Tombol Panah, Enter, Shift+Enter, Tab, Shift+Tab) untuk mempercepat input data secara berurutan.
   - Penandaan warna instan untuk jawaban benar (hijau) dan salah (merah).

2. **Perhitungan Statistik Otomatis & Real-time**:
   - **Tingkat Kesukaran (P)**: Klasifikasi Mudah, Sedang, dan Sulit.
   - **Daya Pembeda (D)**: Mengukur kemampuan soal memisahkan siswa berkemampuan tinggi dan rendah.
   - **Validitas Butir ($r_{xy}$)**: Menggunakan Korelasi Pearson Product-Moment untuk menentukan status kevalidan soal.
   - **Reliabilitas Tes**: Menggunakan korelasi belah dua (Spearman-Brown Split-Half) dengan presisi desimal tinggi.

3. **Pengelompokan Siswa (Batas 27%)**:
   - Secara otomatis memisahkan siswa ke dalam **Kelompok Unggul** (27% batas atas skor tertinggi) dan **Kelompok Asor** (27% batas bawah skor terendah) dengan penanda warna baris eksplisit (`Unggul` & `Asor`).

4. **Analisis Fungsi Pengecoh (Distraktor)**:
   - Rekap persentase pilihan tiap butir opsi (A/B/C/D/E) untuk memantau distraktor yang berfungsi baik (dipilih $\ge 5\%$) atau distraktor yang mati ($< 5\%$).

5. **Diagnosis Pedagogis & Rekomendasi Tindakan**:
   - Penilaian kelayakan soal otomatis: **Diterima**, **Perlu Revisi**, atau **Ditolak** dilengkapi narasi diagnosis dan saran perbaikan spesifik per butir soal.

6. **Impor & Ekspor Data Fleksibel**:
   - **Impor Cepat**: Tempel (*paste*) data langsung dari tabel Microsoft Excel atau CSV.
   - **Ekspor Laporan (.txt)**: Mengunduh laporan offline lengkap berformat berkas `.ANA` dalam bentuk teks (.txt) yang rapi untuk arsip administrasi guru.
   - **Ekspor CSV**: Mengunduh rekap nilai siswa ke format `.csv`.

---

## 📖 Panduan Penggunaan Aplikasi

### Langkah 1: Inisialisasi Sistem (Tampilan Awal)
1. Buka aplikasi di peramban (browser). Anda akan disambut oleh halaman utama **LISISOL**.
2. Klik tombol **"Mulai Sistem"**.
3. Isi konfigurasi awal lembar evaluasi:
   - **Nama Pendidik (Guru)**: Nama guru pengampu.
   - **Nama Mata Pelajaran**: Pelajaran yang dievaluasi (misal: Kimia Organik).
   - **Tingkat Kelas**: Kelas yang diuji (misal: Kelas XI MIPA 1).
   - **Jumlah Soal**: Jumlah butir pertanyaan ujian (1 s/d 100).
   - **Jumlah Siswa**: Jumlah siswa peserta ujian.
4. Klik **"Buat Lembar Analisis"**. Sistem akan membuat lembar spreadsheet kosong sesuai ukuran yang Anda tentukan.

---

### Langkah 2: Pengisian Kunci Jawaban & Data Jawaban Siswa
1. Di tab **"Dashboard Guru & Sheet"**:
   - **Baris Kunci Jawaban (Baris KEY berwarna hitam)**: Masukkan kunci jawaban guru untuk setiap kolom soal (`S1` s/d `Sn`) dengan huruf pilihan ganda (`A`/`B`/`C`/`D`/`E`).
   - **Tabel Jawaban Siswa**:
     - Isi kolom **Nama Siswa** (klik ganda atau tekan Enter untuk mengedit langsung).
     - Isi sel jawaban siswa dengan huruf pilihan. Kosongkan atau masukkan tanda minus (`-`) untuk menandai jawaban kosong/tidak menjawab.
     - Gunakan tombol arah keyboard untuk berpindah sel secara cepat.
2. *Alternatif Impor Excel*:
   - Jika Anda sudah memiliki data di Excel, klik **"Paste Excel/CSV"** di panel kanan.
   - Salin baris tabel dari Excel Anda (kolom pertama: Nama, kolom berikutnya: jawaban soal per butir) lalu tempel ke dalam kotak teks yang disediakan.
   - Klik **"Proses Data Impor"** untuk memuat data instan.

---

### Langkah 3: Eksplorasi Tab Analisis

* **Dashboard Guru & Sheet**: Mengelola spreadsheet, menambah siswa baru, mengubah KKM kelulusan, atau mengosongkan data.
* **Ringkasan Hasil**: Menampilkan statistik keseluruhan berupa:
  - Jumlah siswa & butir soal.
  - Skor rata-rata, simpang baku (standar deviasi), korelasi XY, dan indeks reliabilitas tes belah dua.
  - Distribusi nilai kelulusan (KKM) dan sebaran kelayakan butir soal.
* **Nilai & Responses**: Menampilkan rekapitulasi skor asli dan bobot nilai setiap siswa lengkap dengan status kelulusan KKM, serta penanda visual khusus bagi siswa yang masuk kelompok **Unggul** (hijau) atau **Asor** (merah). Anda juga dapat mengunduh berkas tabel ini ke format `.csv`.
* **Analisis Butir**: Tabel rekapitulasi keandalan empiris setiap soal. Baris soal dengan status **Ditolak** ditandai merah/kuning untuk kemudahan analisis. Klik baris soal mana pun untuk langsung membuka detail analisis butir tersebut.
* **Fungsi Pengecoh**: Melihat jumlah pemilih dari tiap opsi distraktor. Opsi pengecoh yang mati ($< 5\%$ pemilih) akan ditandai secara otomatis untuk direvisi.
* **Detail & Rekomendasi**: Menampilkan diagnosis pedagogis terperinci dan usulan revisi opsi jawaban dari soal yang dipilih. Gunakan pemilih dropdown atau tombol panah navigasi untuk beralih butir soal.

---

### Langkah 4: Ekspor Laporan Offline (.txt)
1. Buka bagian panel samping (sidebar) konfigurasi global.
2. Klik tombol **"Ekspor Hasil (.txt)"** di bawah tombol **"Kosongkan Data"**.
3. Sistem akan memicu unduhan berkas laporan berformat `.txt` dengan nama dinamis, misalnya `Hasil_Analisis_[MataPelajaran]_[Kelas].txt`. Berkas ini dirancang agar kompatibel dengan standar pelaporan analisis butir soal legasi.

---

## 🛠️ Menjalankan Aplikasi di Komputer Lokal

### Prasyarat
- Komputer Anda harus terinstal [Node.js](https://nodejs.org/) (versi 16 atau lebih baru disarankan).

### Langkah Instalasi
1. Unduh atau klon repositori ini ke komputer lokal Anda:
   ```bash
   git clone https://github.com/septriansyah/LISISOL.git
   cd LISISOL
   ```
2. Pasang dependensi yang diperlukan:
   ```bash
   npm install
   ```
3. Jalankan server pengembangan lokal:
   ```bash
   npm run dev
   ```
4. Buka peramban (browser) dan akses alamat yang tertera pada terminal (biasanya `http://localhost:3000`).

### Membangun Paket Produksi
Untuk mengompilasi dan mengoptimasi aplikasi agar siap dideploy ke server web statis:
```bash
npm run build
```
Hasil build akan berada di direktori `dist/`.

---

## 📝 Catatan Tambahan
Aplikasi ini berjalan **100% di sisi klien (offline-first)**. Tidak ada pengiriman data siswa atau nilai ke server eksternal, sehingga keamanan dan kerahasiaan data evaluasi siswa terjamin sepenuhnya.
