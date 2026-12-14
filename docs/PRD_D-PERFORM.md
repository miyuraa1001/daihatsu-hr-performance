# PRODUCT REQUIREMENTS DOCUMENT (PRD)
# D-PERFORM — DAIHATSU HR & PERFORMANCE HUB

---

## 1. Metadata Dokumen

| Atribut | Keterangan |
|---|---|
| **Nama Produk** | D-PERFORM — Daihatsu HR & Performance Hub |
| **Instansi / Perusahaan** | PT. Astra International Tbk – Daihatsu Sales Operation (DSO) Wilayah Lampung |
| **Jenis Proyek** | Proyek PKL / Magang & Sistem Internal HRD/GA |
| **Versi Aplikasi** | 2026.6.0 (Baseline Produksi + PWA v21) |
| **Platform** | Web Responsive & Progressive Web App (PWA — Mobile Android/iOS & Desktop) |
| **Arsitektur Backend** | Serverless Proxy (Vercel `/api/proxy`) + Google Apps Script + Google Sheets |
| **Repositori Kode** | `daihatsu-hr-performance` |
| **Status Dokumen** | **Final — Siap Serah Terima (Handover Produksi & Dokumentasi Akademik)** |

> [!NOTE]
> Dokumen ini disusun 100% berdasarkan implementasi kode sumber aktual pada repositori produksi **D-PERFORM**, mencakup seluruh modul aktif, hak akses (*RBAC*), validasi data, fitur PWA, dan kriteria serah terima.

---

## 2. Latar Belakang, Masalah, dan Tujuan Produk

### 2.1 Latar Belakang
**PT. Astra International Tbk – Daihatsu Sales Operation (DSO) Wilayah Lampung** membawahi 5 cabang operasional resmi di Provinsi Lampung. Setiap periode berjalan maupun akhir tahun, tim HRD/GA dan para Kepala Cabang melakukan **Penilaian Berbasis Kinerja (PBK)** yang menghimpun data kepegawaian, tingkat kehadiran, partisipasi inovasi (*Suggestion System* & *Quality Control Circle*), kepatuhan disiplin (*Surat Peringatan*), serta kontribusi *Knowledge Management*.

### 2.2 Masalah yang Diselesaikan
1. **Data Tersebar di Banyak Berkas Excel Terpisah:** Data master karyawan berasal dari SAP HR, presensi harian dari sistem CICO/absensi, data SS & QCC dari rekap terpisah, catatan SP dari arsip disiplin, serta materi KM dari folder berkas presentasi PDF/PPT.
2. **Risiko Pencampuran Data Cabang Luar Lampung:** File ekspor SAP/Excel sering kali masih memuat cabang di luar wilayah DSO Lampung, sehingga berisiko mencemari database dan kalkulasi KPI jika tidak dibersihkan sebelum masuk sistem.
3. **Keterlambatan Konsolidasi Acuan PBK:** HRD membutuhkan waktu manual yang lama untuk mencocokkan NPK, menghitung masa kerja, umur, keterlambatan (`> 08:00 WIB`), dan menyusun rekapitulasi siap cetak.
4. **Keterbatasan Isolasi Hak Akses:** Kepala Cabang tidak boleh melihat data cabang lain maupun data sensitif karyawan berstatus *Resign / PPHK*.
5. **Pengalaman Mobile Kurang Seragam:** Tampilan dropdown/pop-up bawaan OS berbeda antara Android, iOS, dan Desktop; layar HP sempit menyulitkan pembacaan tabel lebar tanpa *freeze column* dan *sticky header*.

### 2.3 Tujuan Produk
- Menyediakan portal terpusat (*single source of truth*) berbasis Web & PWA yang dapat dipasang langsung di HP (Android/iOS) maupun PC Desktop.
- Menyediakan mekanisme impor Excel/CSV terstandarisasi dengan **pembersihan otomatis (*auto-cleaning*)** untuk 5 cabang resmi DSO Lampung (dengan pengecualian khusus untuk KM dan SP).
- Memberikan isolasi hak akses berbasis peran (*Role-Based Access Control*) secara ketat antara **Administrator HRD/GA** dan **Kepala Cabang (Kacab)**.
- Mempercepat pengambilan keputusan PBK melalui dashboard KPI interaktif, modal rincian per karyawan, serta ekspor laporan Excel terstruktur (termasuk rekap multi-sheet bulanan).

### 2.4 Cakupan 5 Cabang Resmi DSO Lampung

| Kode BA | Kode Numerik | Nama Cabang Resmi | Alias / Variasi Penulisan yang Dikenali |
|---|---|---|---|
| **D660** | `660` | Lampung A Yani | `d660`, `660`, `0660`, `2660`, `a yani`, `ahmad yani`, `tanjung karang`, `tjk`, `bandar lampung`, `kedaton` |
| **D661** | `661` | Lampung S Hatta | `d661`, `661`, `0661`, `2661`, `s hatta`, `soekarno hatta`, `by pass`, `bypass` |
| **D662** | `662` | Bandarjaya | `d662`, `662`, `0662`, `2662`, `bandar jaya`, `bdj`, `lampung tengah`, `lamteng` |
| **D663** | `663` | Lampung Utara (Kotabumi) | `d663`, `663`, `0663`, `2663`, `lamut`, `kotabumi`, `kota bumi`, `ktb` |
| **D664** | `664` | Lampung Timur (Sukadana) | `d664`, `664`, `0664`, `2664`, `lamtim`, `sukadana` |

---

## 3. Daftar Pengguna & Hak Akses (*User Roles*)

| Fitur / Kapabilitas | Administrator HRD / GA (`admin` / `hrd` / `ga`) | Kepala Cabang (`kacab` / `bm` / `user`) |
|---|---|---|
| **Login (NPK + Password / DDMMYY + Ingat Saya)** | Ya | Ya |
| **Cakupan Data Cabang** | Seluruh 5 cabang (`ALL` atau per cabang `D660`–`D664`) | Terkunci khusus pada 1 cabang wewenang (`disabled`) |
| **Filter Bulan & Tahun** | Bebas pilih (default otomatis: **Bulan & Tahun Berjalan**) | Bebas pilih (default otomatis: **Bulan & Tahun Berjalan**) |
| **Melihat Karyawan Status Resign / PPHK** | Ya (termasuk kolom *Info Resign* & filter status) | **Tidak** (disaring otomatis, hanya karyawan *Aktif*) |
| **Upload / Impor Excel & CSV** | Ya (seluruh 6 tabel database) | Tidak (tombol disembunyikan via `.admin-only-action`) |
| **Input Manual Knowledge Management (KM)** | Ya | Tidak |
| **Edit & Hapus Baris Data (CRUD Langsung ke Sheet)** | Ya | Tidak (*Read-Only*) |
| **Tinjauan Status Karyawan Potensi Resign (PPHK)** | Ya (Banner & Modal Tinjauan) | Tidak |
| **Detail Acuan PBK & Drill-down 6 Kategori** | Ya (seluruh cabang) | Ya (khusus karyawan aktif cabangnya) |
| **Ekspor Laporan Excel (`.xlsx`)** | Ya (seluruh cabang / terfilter & Workbook 6-in-1) | Ya (khusus data cabangnya sendiri) |
| **Install Aplikasi PWA (Mobile & Desktop)** | Ya | Ya |

---

## 4. Spesifikasi Lengkap Halaman, Menu, Fitur, & Aturan Validasi

### 4.1 Halaman Login (`#login-screen`)
- **Tampilan:** Kartu mengambang di tengah layar (*centered card*) dengan logo resmi **Daihatsu Sahabatku**, judul `D-PERFORM`, subjudul `DAIHATSU DSO LAMPUNG`, dan footer copyright resmi.
- **Field Input & Aturan Validasi:**
  - `Username (NPK)` (`#login-username`): Wajib diisi (`required`), teks NPK pengguna.
  - `Password` (`#login-password`): Wajib diisi (`required`), placeholder *"Tanggal lahir (DDMMYY)"*, keterangan *"Password menggunakan 6 digit tanggal lahir (DDMMYY)"*, dilengkapi tombol *toggle* lihat/sembunyikan password.
  - `Ingat Saya` (`#remember-me`): Checkbox opsional; jika dicentang, sesi disimpan di `localStorage` (`dperform_auth_session`) untuk *auto-login* saat aplikasi dibuka kembali.
- **Alur:** Submit memanggil aksi `LOGIN` ke `/api/proxy`. Jika gagal, menampilkan pesan error di `#login-error-msg`. Jika sukses, langsung masuk ke aplikasi utama dan otomatis menyetel filter ke **Bulan Berjalan & Tahun Berjalan**.

### 4.2 Navigasi Sidebar, Header Global, & Fitur PWA
- **Header Sidebar:** Logo resmi **Daihatsu Sahabatku** + label `D-PERFORM • DSO LAMPUNG`.
- **Daftar Menu Sidebar:**
  1. **Dashboard** (`#nav-dashboard`)
  2. **Master Karyawan** (`#nav-master-karyawan`)
  3. **Absensi** (`#nav-absensi`)
  4. **Suggestion System (SS)** (`#nav-ss`)
  5. **QCC** (`#nav-qcc`)
  6. **Surat Peringatan (SP)** (`#nav-sp`)
  7. **Knowledge Management** (`#nav-km`)
  8. **Download Aplikasi (PWA)** (`#nav-pwa-install`) — menyatu tepat di bawah KM, menampilkan ikon D-PERFORM transparan dan status dinamis (`Install` saat *prompt* native siap, `PWA` untuk panduan manual, atau `Aktif` saat berjalan dalam mode aplikasi terpasang/standalone).
- **Widget Kesiapan Data Cabang (`#sidebar-readiness-card`):** Menampilkan progres kumulatif 12 bulan menuju PBK (Master, Absensi, SS & QCC). Klik kartu ini membuka menu **Rekapitulasi Data Pendukung PBK** (`#view-pbk`).
- **Tombol Keluar Aplikasi:** Tombol merah Daihatsu (`#E60012`) di bagian bawah sidebar yang membuka modal konfirmasi logout (`#modal-logout`).
- **Header Filter Global (Desktop & Mobile 2-Baris):**
  - Filter **Cabang Wewenang**, **Bulan**, dan **Tahun** (otomatis disinkronkan antara Desktop, Mobile, Absensi, dan KM).
  - Seluruh dropdown menggunakan **Custom Dropdown Engine** (popover di Desktop, *Bottom Sheet* seragam di Mobile Android/iOS).

### 4.3 Menu 1 — Dashboard Utama (`#view-dashboard`)
- **Banner Mode Admin** (khusus Admin): Akses cepat tombol **Upload Data HR (.xlsx)** (`Data_Kehadiran`).
- **Kartu Sapaan & Periode Aktif:** Menampilkan nama pengguna, deskripsi peran/cabang, serta badge periode aktif (`#welcome-period-badge`).
- **6 Kartu KPI Eksekutif Interaktif** (klik kartu langsung berpindah ke modul terkait):
  1. **Master Karyawan:** Total karyawan aktif, grafik donat komposisi 3-Pilar (*Sales*, *Service/Bengkel*, *Admin & Ops*), dan rincian 4 kategori status kepegawaian (*Contract*).
  2. **Absensi & Disiplin:** Rata-rata tingkat kehadiran (%), sparkline tren, jumlah *Tanpa Keterangan*, *Sering Telat*, dan badge status (*Sangat Baik* jika $\ge 95\%$).
  3. **Suggestion System (SS):** Total ide masuk vs target cabang, *progress bar* realisasi, partisipasi staf (%), dan rincian status *IBRA / Lunas* vs *Proses / Review*.
  4. **Quality Control Circle (QCC):** Total circle proyek, status *Finish* vs *Progress*, dan kartu *Predikat Terbaik Bulan Ini*.
  5. **Surat Peringatan (SP):** Total kasus sanksi aktif & rincian 5 tingkat sanksi (*Teguran*, *SP 1*, *SP 2*, *SP 3*, *SPPT*).
  6. **Knowledge Management (KM):** Total dokumen KM, kontributor aktif, dan ketercapaian sharing pengetahuan.
- **Tabel Ringkasan Karyawan:** Pencarian *debounced* 180ms, filter status karyawan (Aktif/Resign khusus Admin), tombol **Detail Kinerja** (membuka Modal Acuan PBK), *freeze* khusus kolom **Nama Karyawan** di sisi kiri, dan header tabel *sticky* di atas.

### 4.4 Menu 2 — Master Karyawan (`#view-master-karyawan`)
- **Aksi Header:** **Upload Master** (Admin), **Ekspor Excel**, dan **Tampilkan/Sembunyikan Insight**.
- **Banner Pengingat Tinjauan Resign (khusus Admin):** Muncul otomatis jika pada upload Master baru ditemukan karyawan aktif sebelumnya yang tidak tercantum di berkas baru (*omitted employees*). Admin dapat memilih **Tetap Aktif** atau **Tandai Resign** lengkap dengan tanggal efektif dan alasan resmi **Formulir PPHK** (beserta hint lampiran wajib SOP).
- **Mode Tampilan:**
  - *Mode Tabel Ringkas Modern* vs *Mode Kolom Penuh SAP (19 kolom)*.
  - *Mode Kartu Profil* (*Card View*).
- **Filter & Pencarian:** Pencarian teks (NPK, nama, jabatan, cabang, golongan), filter status kontrak (`#mk-filter-kontrak`), dan kartu KPI interaktif.
- **CRUD Baris (Admin):** Tombol **Detail** (PBK), **Edit** (`#modal-edit-row` dengan dropdown otomatis tersinkron antara Cabang `P.subarea` dan `Business area`), serta **Hapus** (`#modal-delete-row`).

### 4.5 Menu 3 — Absensi & Kehadiran (`#view-absensi`)
- **Aksi Header:** **Upload Absensi** (warna Indigo, Admin), **Ekspor Excel** (warna Emerald — mendukung ekspor 1 sheet Rekap + 12 sheet Bulanan Januari–Desember saat filter *Semua Bulan*), dan **Toggle Insight**.
- **4 Kartu KPI Interaktif** (klik langsung menyaring tabel): *Total Presensi*, *Tepat Waktu* ($\le 08:00$), *Terlambat* ($> 08:00$), dan *Tanpa Keterangan*.
- **2 Mode Tabel:**
  - **Mode Rekap Per Karyawan:** Agregasi otomatis per NPK (Total Hari, Hadir, Tepat Waktu, Telat, Tanpa Keterangan, % Kehadiran, Rata-rata Jam Kerja) + tombol **Detail Log** (`#modal-abs-emp-detail`) untuk melihat rincian harian 1 karyawan.
  - **Mode Log Harian Mentah:** Menampilkan log presensi per hari dengan **paginasi bertahap 100 baris** (*"Tampilkan 100 Baris Berikutnya"*) agar ringan di perangkat mobile.

### 4.6 Menu 4 — Suggestion System / SS (`#view-ss`)
- **Aksi Header:** **Upload SS** (Admin), **Ekspor Excel**, dan **Toggle Insight**.
- **Insight Analitik:** Total ide masuk, partisipasi karyawan aktif (standar optimal $\ge 80\%$), serta **6 Kartu Pipeline Status Reward Interaktif** (*Proses Penilaian*, *Berita Acara*, *BPH*, *IBRA / Lunas*, *Revisi*, dll.) yang dapat diklik untuk memfilter tabel.
- **Tabel & Detail:** Pencarian *debounced*, filter status reward, *toggle* kolom ringkas/lengkap (21 kolom), serta modal **Detail SS** (`#modal-ss-detail`) menampilkan tema, inovator, fasilitator, nominal & status reward, info AstraPay, No. Berita Acara, dan No. BPH.

### 4.7 Menu 5 — Quality Control Circle / QCC (`#view-qcc`)
- **Aksi Header:** **Upload QCC** (Admin), **Ekspor Excel**, dan **Toggle Insight**.
- **Insight Analitik:** Total Circle terdaftar, kartu status *Finish* vs *Progress*, dan *Gugus Mutu Terbaik*.
- **Tabel & Detail Risalah:** Pencarian tim/leader/tema, filter status, *toggle* kolom ringkas/lengkap (29 kolom), dan modal **Detail Risalah QCC** (`#modal-qcc-risalah`) menampilkan susunan anggota tim (Leader + Anggota 1–7), tahapan PDCA (*Plan L1–3*, *Do L4*, *Check L5*, *Action L6–8*), serta administrasi berkas risalah.

### 4.8 Menu 6 — Surat Peringatan / SP (`#view-sp`)
- **Aksi Header:** **Upload SP** (Admin), **Ekspor Excel**, dan **Toggle Insight**.
- **Insight Analitik:** Total sanksi aktif, distribusi 5 tingkat sanksi (*Teguran*, *SP 1*, *SP 2*, *SP 3*, *SPPT*), dan status kepatuhan disiplin.
- **Tabel & Validasi:** Pencarian NPK/nama/alasan, filter tingkat sanksi (`ALL`, `ACTIVE_ONLY`, per tingkat, `CLEAN_ONLY`), *toggle* kolom, serta CRUD Admin. **Pengecualian Cabang:** Upload `Data_SP` dikecualikan dari pembersihan ketat 5 cabang sesuai kebijakan operasional HRD.

### 4.9 Menu 7 — Knowledge Management / KM (`#view-km`)
- **Aksi Header:** **Import KM** (Admin), **Ekspor Excel**, dan **Toggle Insight**.
- **Fitur Otomatisasi Rekap KM:** Di dalam modal upload KM tersedia tombol **Unduh Skrip (`.bat`)** (`Rekap_KM_Otomatis.bat`) yang memindai folder berkas PDF/PPT lokal dan mengekstrak NPK, Judul, Tanggal, & Waktu menjadi `Rekap_KM_Siap_Upload.csv`, serta tombol **Input Manual KM** (`#modal-add-km`) dengan *auto-lookup* nama dari Master Karyawan.
- **Auto-Fill & Pengecualian:** Jika kolom `NAMA` kosong saat upload, sistem otomatis mencari nama dari `Master_Karyawan` berdasarkan NPK; jika `TANGGAL`/`TIME` kosong, diisi otomatis sesuai waktu unggah. Upload KM juga dikecualikan dari pembersihan ketat 5 cabang.
- **Ekspor KM Multi-Sheet:** Saat filter *Semua Bulan*, menghasilkan **Sheet 1 `Rekap_KM`** (dikelompokkan per cabang dengan kolom Nama, NPK, Total per Tahun, dan rincian Januari–Desember) + **12 Sheet Bulanan** (Januari s/d Desember berisi No, Nama, NPK, Cabang, Judul, Tanggal, Jam).

### 4.10 Modal Detail Acuan PBK (`#modal-pbk-detail`) & Rekap PBK (`#view-pbk`)
- Menampilkan **6 Kartu Ringkasan Interaktif** per karyawan (*Kehadiran*, *Sumbang Saran*, *QCC*, *Profil & Kontrak*, *Kedisiplinan/SP*, *Knowledge Management*), dilengkapi *drill-down* rincian tabel/profil langsung di dalam modal.
- Jika karyawan berstatus *Resign*, banner merah PPHK tampil khusus untuk Admin.
- Menu **Rekapitulasi PBK** menyediakan tombol **Ekspor Data Kinerja Cabang** (1 sheet Rekap Karyawan dengan kolom Umur & Masa Kerja terpisah + 12 sheet log kehadiran bulanan jika *Semua Bulan*).

### 4.11 Aturan Validasi & Pembersihan Otomatis Saat Upload Excel/CSV
- **Normalisasi Header & Safe Typecasting:** Header berkas dibersihkan dari spasi/baris baru dan dicocokkan melalui kamus alias (`SCHEMAS[targetSheet].aliases`).
- **Auto-Cleaning 5 Cabang Resmi DSO Lampung:** Untuk seluruh tabel **kecuali** `Knowledge_management` (`Data_KM`) dan `Data_SP`, setiap baris divalidasi oleh `isLampungBranch()`. Baris yang kode BA atau nama cabangnya secara eksplisit di luar 5 cabang resmi (`D660`–`D664`) langsung **dibuang/dibersihkan** sehingga tidak masuk ke database Google Sheets maupun tampilan frontend.
- Jika seluruh baris dalam berkas berasal dari luar Lampung, proses upload otomatis dibatalkan dengan notifikasi custom dialog (`showAppAlert`).

---

## 5. Output & Integrasi Sistem

| Jenis Output / Integrasi | Deskripsi Implementasi |
|---|---|
| **Ekspor Excel Per Modul (`.xlsx`)** | Menggunakan pustaka `SheetJS (XLSX)` di sisi klien untuk seluruh 6 modul. |
| **Ekspor Rekap Multi-Sheet (Absensi, KM, PBK)** | Menghasilkan workbook dengan 1 Sheet Rekap Tahunan/Cabang + 12 Sheet Bulanan (Januari–Desember). |
| **Ekspor Master Workbook 6-in-1** | Fungsi `exportAllSheetsToSingleWorkbook()` mengekspor seluruh 6 sheet database dalam 1 file `.xlsx` terpadu. |
| **Template Excel Kosong** | Tombol *Unduh Format Kosong* di Modal Upload menghasilkan template `.xlsx` dengan header baku & contoh nilai. |
| **Skrip Otomatisasi Lokal (`.bat`)** | `Rekap_KM_Otomatis.bat` (PowerShell Base64 UTF-16LE) untuk memindai folder presentasi PDF/PPT menjadi CSV siap unggah. |
| **Integrasi Google Sheets & Apps Script** | Melalui proxy serverless Vercel `/api/proxy` dengan injeksi `SECRET_TOKEN` di sisi server dan dukungan *Split Loading*. |
| **Progressive Web App (PWA)** | `manifest.json` + Service Worker `sw.js` untuk instalasi langsung di Android, iOS, dan Desktop. |

---

## 6. Kebutuhan Non-Fungsional (*Non-Functional Requirements*)

### 6.1 Keamanan
- **Isolasi Rahasia Server-Side:** `API_URL` dan `SECRET_TOKEN` hanya disimpan di *Environment Variables* Vercel dan disisipkan oleh `/api/proxy`; tidak pernah terekspos ke kode frontend.
- **Proteksi Repositori:** File `.gitignore` mengecualikan seluruh berkas Google Apps Script (`*.gs`, `Code.gs`, `kode.gs`, `docs/*.gs`) dan `.env*` agar tidak ter-publish ke GitHub.
- **RBAC Berlapis:** Validasi peran Admin vs Kacab diterapkan di backend (`loginUser` / `assignedBACodes`) dan frontend (`isUserAdmin`, `applyBranchScope`, penyembunyian aksi mutasi & data resign).

### 6.2 Performa & Efisiensi
- **Default Periode Berjalan:** Aplikasi langsung memuat filter **Bulan Berjalan & Tahun Berjalan** saat dibuka.
- **Stale-While-Revalidate + Non-Blocking Sync:** Menampilkan cache terakhir secara instan tanpa overlay layar penuh, sementara sinkronisasi berjalan di latar belakang melalui indikator pill non-blocking.
- **Split Loading & Cache Berlapis:** In-memory cache 60 detik di `/api/proxy`, `CacheService` 5 menit di Apps Script (`GET_DASHBOARD_LIGHT`), serta pemisahan `Data_Kehadiran` (`GET_ATTENDANCE`).
- **Optimasi DOM & Algoritma:** *Lazy Rendering* per menu (`_dirtyViews`), debounce pencarian 180ms, penghapusan loop $O(N^2)$ dengan `Map` ($O(1)$), paginasi 100 baris Log Harian Absensi, serta `MutationObserver` teroptimasi.

### 6.3 Responsivitas & Keseragaman Lintas Perangkat
- **100% Komponen Kustom:** Seluruh pop-up (`showAppAlert`/`showAppConfirm`) dan 25 dropdown `<select>` memakai antarmuka kustom seragam (Popover di Desktop, *Bottom Sheet* di Mobile).
- **Kenyamanan Baca Mobile:** Skala tipografi mobile minimal `10.5px`–`13px`, filter bar 2 baris lega, tombol aksi `grid-cols-2` tanpa overflow, *Pull-to-Refresh* (swipe dari atas ke bawah tanpa logout), *freeze* khusus 1 kolom Nama di kiri, dan header tabel *sticky* (`z-35`/`z-45`).

---

## 7. Kriteria Serah Terima Produksi (*Handover Acceptance Criteria*)

| No | Kriteria Penerimaan | Indikator Terpenuhi |
|---|---|---|
| 1 | **Autentikasi & RBAC** | Admin dapat mengakses 5 cabang & fitur CRUD; Kacab hanya melihat karyawan aktif di 1 cabang miliknya. |
| 2 | **Pembersihan Cabang Otomatis** | Upload Excel berisi cabang luar Lampung untuk Master/Absensi/SS/QCC otomatis membersihkan baris non-Lampung; KM & SP tetap diterima sesuai aturan. |
| 3 | **Akurasi Sinkronisasi CRUD** | Upload, Edit, dan Hapus data tersinkron ke Google Sheets dan otomatis membersihkan cache proxy & Apps Script. |
| 4 | **Kelengkapan Ekspor Laporan** | Ekspor Excel per modul, Rekap KM (1 Rekap per cabang + 12 sheet bulanan), dan Rekap PBK menghasilkan file `.xlsx` valid. |
| 5 | **Kesiapan PWA & Mobile** | Aplikasi dapat dipasang di Android/Desktop/iOS dengan ikon D-PERFORM transparan, mendukung *Pull-to-Refresh*, dan tidak ada teks/tombol terpotong. |
| 6 | **Keamanan Kredensial** | Tidak ada `SECRET_TOKEN`, `API_URL`, atau file `.gs` yang tersimpan di repositori GitHub publik. |
