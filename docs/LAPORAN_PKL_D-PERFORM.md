# LAPORAN PRAKTIK KERJA LAPANGAN (PKL)

## PERANCANGAN DAN IMPLEMENTASI SISTEM INFORMASI MONITORING KINERJA HR & ACUAN PBK BERBASIS WEB PROGRESSIVE WEB APP (D-PERFORM) PADA PT. ASTRA INTERNATIONAL TBK – DAIHATSU SALES OPERATION (DSO) WILAYAH LAMPUNG

---

<div align="center">

**Disusun Sebagai Salah Satu Syarat Menyelesaikan Praktik Kerja Lapangan (PKL)**

<br>

**Disusun Oleh:**  
**Nama:** `[Nama Lengkap Mahasiswa / Siswa]`  
**NIM / NIS:** `[NIM / NIS]`  
**Program Studi / Jurusan:** `[Program Studi / Jurusan]`  

<br>

**[Nama Fakultas / Sekolah]**  
**[Nama Universitas / Institusi Pendidikan]**  
**[Kota, Tahun]**

</div>

---

## LEMBAR PENGESAHAN

Laporan Praktik Kerja Lapangan (PKL) dengan judul **"Perancangan dan Implementasi Sistem Informasi Monitoring Kinerja HR & Acuan PBK Berbasis Web Progressive Web App (D-PERFORM) pada PT. Astra International Tbk – Daihatsu Sales Operation (DSO) Wilayah Lampung"** telah diperiksa, disetujui, dan disahkan pada:

- **Hari / Tanggal:** `[Hari, Tanggal Bulan Tahun]`
- **Periode Pelaksanaan PKL:** `[Tanggal Mulai] s/d [Tanggal Selesai]`
- **Lokasi Instansi:** PT. Astra International Tbk – Daihatsu Sales Operation (DSO) Wilayah Lampung

| Mengetahui / Menyetujui | Tanda Tangan |
|---|---|
| **Pembimbing Lapangan (Instansi)**<br>`[Nama Pembimbing Lapangan]`<br>Jabatan: `[Jabatan Pembimbing Lapangan]` | <br><br>___________________________ |
| **Dosen / Guru Pembimbing**<br>`[Nama Dosen / Guru Pembimbing]`<br>NIP / NIDN: `[NIP / NIDN]` | <br><br>___________________________ |
| **Ketua Program Studi / Kepala Jurusan**<br>`[Nama Ketua Prodi / Kajur]`<br>NIP / NIDN: `[NIP / NIDN]` | <br><br>___________________________ |

---

## KATA PENGANTAR

Puji syukur ke hadirat Tuhan Yang Maha Esa atas rahmat dan karunia-Nya sehingga penulis dapat menyelesaikan Praktik Kerja Lapangan (PKL) serta menyusun laporan berjudul **"Perancangan dan Implementasi Sistem Informasi Monitoring Kinerja HR & Acuan PBK Berbasis Web Progressive Web App (D-PERFORM) pada PT. Astra International Tbk – Daihatsu Sales Operation (DSO) Wilayah Lampung"** tepat pada waktunya.

Laporan ini disusun berdasarkan pengalaman langsung, observasi alur kerja, serta pengembangan perangkat lunak yang dilakukan penulis selama melaksanakan PKL di lingkungan HRD & GA PT. Astra International Tbk – Daihatsu Sales Operation (DSO) Wilayah Lampung. Aplikasi **D-PERFORM** dikembangkan untuk menjawab kebutuhan integrasi data kepegawaian, presensi, *Suggestion System* (SS), *Quality Control Circle* (QCC), *Surat Peringatan* (SP), dan *Knowledge Management* (KM) sebagai acuan Penilaian Berbasis Kinerja (PBK) pada 5 cabang resmi wilayah Lampung.

Penulis mengucapkan terima kasih yang sebesar-besarnya kepada:
1. `[Nama Pimpinan Instansi / Kepala Cabang / HR Head]` selaku pimpinan di PT. Astra International Tbk – Daihatsu Sales Operation Wilayah Lampung.
2. `[Nama Pembimbing Lapangan]` selaku pembimbing lapangan yang telah memberikan arahan, data kebutuhan bisnis, dan evaluasi selama pengembangan sistem.
3. `[Nama Dosen / Guru Pembimbing]` selaku pembimbing akademik dari `[Nama Institusi]`.
4. Seluruh staf dan rekan kerja di lingkungan PT. Astra International Tbk – Daihatsu Sales Operation Wilayah Lampung yang telah membantu pelaksanaan PKL.

Penulis menyadari laporan ini masih memiliki keterbatasan. Oleh karena itu, kritik dan saran yang membangun sangat diharapkan demi penyempurnaan di masa mendatang.

`[Kota]`, `[Tanggal Bulan Tahun]`  
Penulis,  

`[Nama Lengkap]`

---

## DAFTAR ISI

- [LEMBAR PENGESAHAN](#lembar-pengesahan)
- [KATA PENGANTAR](#kata-pengantar)
- [BAB I — PENDAHULUAN](#bab-i--pendahuluan)
- [BAB II — GAMBARAN UMUM PERUSAHAAN](#bab-ii--gambaran-umum-perusahaan)
- [BAB III — LANDASAN TEORI](#bab-iii--landasan-teori)
- [BAB IV — PERANCANGAN, IMPLEMENTASI, DAN PENGUJIAN SISTEM](#bab-iv--perancangan-implementasi-dan-pengujian-sistem)
- [BAB V — PENUTUP](#bab-v--penutup)
- [DAFTAR PUSTAKA](#daftar-pustaka)
- [DAFTAR LAMPIRAN](#daftar-lampiran)

---

## BAB I — PENDAHULUAN

### 1.1 Latar Belakang
Pengelolaan sumber daya manusia pada jaringan ritel otomotif seperti **PT. Astra International Tbk – Daihatsu Sales Operation (DSO) Wilayah Lampung** menuntut ketepatan dan kecepatan informasi kinerja karyawan di 5 cabang operasional (`D660` Lampung A Yani, `D661` Lampung S Hatta, `D662` Bandarjaya, `D663` Kotabumi / Lampung Utara, dan `D664` Lampung Timur / Sukadana). Setiap periode evaluasi, manajemen melaksanakan **Penilaian Berbasis Kinerja (PBK)** yang mencakup unsur kehadiran, inovasi perbaikan (*Suggestion System* & *Quality Control Circle*), kepatuhan disiplin (*Surat Peringatan*), serta kontribusi berbagi pengetahuan (*Knowledge Management*).

Sebelum adanya sistem terpadu, seluruh data tersebut dikelola dalam berkas Excel yang terpisah-pisah antar modul. Akibatnya, proses rekapitulasi acuan PBK memerlukan waktu manual yang panjang, rentan terhadap duplikasi atau tercampurnya data karyawan di luar 5 cabang resmi DSO Lampung, serta belum mendukung isolasi hak akses otomatis antara Administrator HRD dan Kepala Cabang.

Berangkat dari permasalahan tersebut, dikembangkanlah aplikasi **D-PERFORM (Daihatsu HR & Performance Hub)** berbasis Web Responsif dan *Progressive Web App* (PWA) yang terintegrasi dengan Google Sheets melalui arsitektur serverless proxy aman.

### 1.2 Rumusan Masalah
1. Bagaimana mengintegrasikan 6 sumber data HR (Master Karyawan, Kehadiran, SS, QCC, SP, dan KM) ke dalam satu dashboard terpusat sebagai acuan PBK yang akurat?
2. Bagaimana menerapkan isolasi hak akses (*Role-Based Access Control*) agar Kepala Cabang hanya dapat melihat data karyawan aktif di cabangnya sendiri, sementara Administrator HRD memiliki akses penuh?
3. Bagaimana mencegah masuknya data di luar 5 cabang resmi DSO Lampung saat proses unggah Excel/CSV, sekaligus tetap mendukung pengecualian operasional untuk modul KM dan SP?
4. Bagaimana merancang antarmuka yang cepat, nyaman dibaca di perangkat mobile (Android/iOS) maupun desktop, serta dapat dipasang layaknya aplikasi native (PWA)?

### 1.3 Batasan Masalah
1. Cakupan wilayah operasional dibatasi pada 5 cabang resmi DSO Lampung (`D660`, `D661`, `D662`, `D663`, `D664`).
2. Sistem berfokus pada pengelolaan dan visualisasi data pendukung PBK (bukan pengganti sistem *payroll* atau SAP HR pusat).
3. Penyimpanan basis data menggunakan Google Sheets (7 tab baku) yang diakses melalui Google Apps Script dan proxy serverless Vercel.

### 1.4 Tujuan dan Manfaat
**Tujuan:**
- Membangun sistem informasi dashboard HR & kinerja berbasis Web dan PWA yang responsif di mobile maupun desktop.
- Menyediakan fitur unggah Excel/CSV terstandarisasi dengan pembersihan otomatis 5 cabang DSO Lampung, CRUD baris langsung ke Google Sheets, serta ekspor laporan Excel multi-sheet.

**Manfaat:**
- **Bagi Perusahaan / HRD:** Memangkas waktu konsolidasi data PBK dari hitungan minggu menjadi instan, meningkatkan akurasi data, dan menyediakan kontrol akses terukur.
- **Bagi Kepala Cabang:** Memudahkan pemantauan kehadiran, ide SS, proyek QCC, dan profil kinerja staf aktif di cabang masing-masing secara mandiri dari PC maupun ponsel.
- **Bagi Penulis:** Mengaplikasikan ilmu rekayasa perangkat lunak, keamanan arsitektur API, optimasi performa web, dan pengembangan PWA secara nyata di dunia kerja.

### 1.5 Metode Pelaksanaan
Pengembangan sistem mengikuti pendekatan *Iterative Prototyping* yang terdiri atas:
1. **Observasi & Pengumpulan Kebutuhan:** Wawancara bersama tim HRD/GA DSO Lampung serta analisis struktur kolom Excel eksisting (SAP HR, CICO, SS, QCC, SP, KM).
2. **Perancangan Arsitektur & Basis Data:** Pemodelan arsitektur 3 lapis (Frontend PWA → Vercel Serverless Proxy → Google Apps Script & Sheets) serta pemetaan 7 skema tabel.
3. **Implementasi & Optimasi:** Pembangunan modul JavaScript terstruktur, komponen UI kustom lintas perangkat, dan optimasi performa (*Split Loading*, *Cache*, *Lazy Render*, *Debounce*).
4. **Pengujian & Evaluasi:** Pengujian fungsional *Black-Box* pada seluruh peran pengguna serta verifikasi responsivitas Android, iOS, dan Desktop.

---

## BAB II — GAMBARAN UMUM PERUSAHAAN

### 2.1 Profil Perusahaan
**PT. Astra International Tbk – Daihatsu Sales Operation (DSO)** merupakan unit bisnis penjualan, perawatan berkala, dan penyediaan suku cadang resmi kendaraan Daihatsu di bawah naungan grup PT. Astra International Tbk. Wilayah operasional **DSO Lampung** mengelola 5 cabang resmi yang melayani konsumen di seluruh Provinsi Lampung, yaitu:
1. **Lampung A Yani (`D660`)** — Bandar Lampung
2. **Lampung S Hatta (`D661`)** — Bandar Lampung (Bypass)
3. **Bandarjaya (`D662`)** — Lampung Tengah
4. **Kotabumi / Lampung Utara (`D663`)** — Lampung Utara
5. **Lampung Timur / Sukadana (`D664`)** — Lampung Timur

### 2.2 Nilai dan Budaya Kerja
Operasional DSO Lampung berlandaskan filosofi **Catur Dharma Astra** dan budaya perbaikan berkelanjutan (*Continuous Improvement / Kaizen*) yang diwujudkan secara nyata melalui program:
- **Suggestion System (SS):** Usulan ide perbaikan individu karyawan pada area kerja masing-masing.
- **Quality Control Circle (QCC):** Gugus kendali mutu berbasis tim menggunakan metodologi 8 Langkah PDCA (*Plan–Do–Check–Action*).
- **Knowledge Management (KM):** Dokumentasi dan sesi berbagi praktik terbaik (*sharing session*) lintas fungsi *Sales*, *Service*, dan *Admin*.

### 2.3 Proses Bisnis Berjalan (HRD & PBK)
Pada operasional berjalan, tim HRD/GA menghimpun data dari 6 sumber utama (SAP Master Karyawan, log presensi harian CICO, rekap SS, daftar circle QCC, catatan Surat Peringatan, dan arsip materi KM). Data tersebut direkap secara berkala untuk dievaluasi oleh Kepala Cabang dan HRD dalam rangka Penilaian Berbasis Kinerja (PBK) serta pemantauan status kepegawaian (aktif, kontrak/PKWT, maupun proses PPHK/resign).

---

## BAB III — LANDASAN TEORI

Teknologi yang digunakan dalam pengembangan **D-PERFORM** disesuaikan 100% dengan implementasi aktual pada kode sumber:

1. **HTML5, CSS3, & Tailwind CSS:** Digunakan untuk membangun antarmuka *Single Page Application* (SPA) yang adaptif terhadap berbagai ukuran layar (*mobile-first responsive design*).
2. **JavaScript Modular (Vanilla ES6+):** Logika aplikasi dipisah ke dalam 9 modul fungsional (`api.js`, `ui-components.js`, `auth.js`, `navigation.js`, `dashboard.js`, `employee.js`, `modals.js`, `pwa.js`, `main.js`) tanpa ketergantungan framework berat sehingga waktu muat cepat.
3. **Progressive Web App (PWA) & Service Worker:** Memanfaatkan `manifest.json`, ikon transparan standar (`192x192`, `512x512`, `apple-touch-icon`), event `beforeinstallprompt`, serta `sw.js` dengan strategi *Network-First* untuk aset statis dan *Network-Only* untuk `/api/`.
4. **Serverless Function & API Proxy (Vercel):** Endpoint `/api/proxy` (`api/proxy.js`) berfungsi sebagai gerbang keamanan sisi server untuk menyembunyikan `API_URL` dan `SECRET_TOKEN`, menyediakan *in-memory cache* 60 detik, serta menangani *retry* otomatis.
5. **Google Sheets & Google Apps Script (V8):** Berperan sebagai basis data *cloud* yang akrab bagi tim HRD, dilengkapi endpoint `doPost`/`doGet`, `CacheService` 5 menit, dan *batch read/write*.
6. **SheetJS (`xlsx`):** Pustaka JavaScript di sisi browser untuk membaca file `.xlsx`/`.xls`/`.csv` saat impor dan menghasilkan file `.xlsx` multi-sheet saat ekspor tanpa membebani server.
7. **Role-Based Access Control (RBAC):** Mekanisme pembatasan akses berdasarkan peran (`Admin` vs `Kacab`) untuk menjamin isolasi data antar cabang dan perlindungan data karyawan resign.
8. **Pengujian *Black-Box Testing*:** Metode pengujian perangkat lunak yang berfokus pada validasi kesesuaian input dan output fungsional sistem berdasarkan kebutuhan pengguna tanpa menguji jalur logika internal baris demi baris.

---

## BAB IV — PERANCANGAN, IMPLEMENTASI, DAN PENGUJIAN SISTEM

### 4.1 Perbandingan Sistem Lama vs Sistem Baru

| Aspek | Sistem Lama (Manual Excel) | Sistem Baru (D-PERFORM Web & PWA) |
|---|---|---|
| **Penyimpanan & Konsolidasi** | Berkas Excel terpisah per modul & per bulan | Terpadu dalam 7 tab Google Sheets & 1 dashboard SPA |
| **Validasi Cabang Lampung** | Penyaringan manual, rawan data cabang luar masuk | Pembersihan otomatis 5 cabang DSO Lampung saat upload |
| **Hak Akses Kepala Cabang** | Berkas dikirim manual, rawan kebocoran data cabang lain | RBAC otomatis: terkunci 1 cabang & hanya karyawan aktif |
| **Pengalaman Mobile** | Sulit membuka file Excel besar di HP | PWA siap pasang, *Bottom Sheet* dropdown, *freeze* kolom Nama, *Pull-to-Refresh* |
| **Pelaporan & Rekap PBK** | Rekap manual 2–3 minggu | Instan: Modal PBK 6 kartu + Ekspor Excel multi-sheet (13 sheet KM/Absensi) |

### 4.2 Arsitektur Sistem

```mermaid
flowchart LR
    Client["Perangkat Pengguna\n(Android, iOS, Desktop PWA)"]
    Vercel["Vercel Edge & Serverless\nStatic App + /api/proxy\n(Injeksi Token + Cache 60s)"]
    GAS["Google Apps Script\nGET_DASHBOARD_LIGHT,\nGET_ATTENDANCE, CRUD\n(CacheService 5 Menit)"]
    DB["Google Sheets\n(7 Tab Database DSO Lampung)"]

    Client -->|"HTTPS POST /api/proxy"| Vercel
    Vercel -->|"POST + SECRET_TOKEN"| GAS
    GAS <-->|"getValues / setValues"| DB
```

### 4.3 Desain Basis Data (7 Tab Google Sheets)
Basis data terdiri atas 7 tab baku yang saling berelasi melalui kunci **NPK (`Personnel no.` / `NPK`)** dan **Kode Business Area (`D660`–`D664`)**:
1. `Username` (5 kolom) — Autentikasi pengguna, peran (`Admin`/`Kacab`), dan cabang wewenang.
2. `Master_Karyawan` (19 kolom) — Profil pegawai SAP, kontrak, tanggal lahir, TMT, status aktif/resign, dan alasan PPHK.
3. `Data_Kehadiran` (19 kolom) — Log presensi harian, jam masuk/pulang, durasi kerja, dan geofencing.
4. `Data_SS` (21 kolom) — Usulan ide Kaizen, fasilitator, dan pipeline status reward.
5. `Data_QCC` (29 kolom) — Tim circle, anggota 1–7, tahapan PDCA langkah 1–8, dan risalah konvensi.
6. `Data_SP` (5 kolom) — Tingkat sanksi (*Teguran*, *SP 1–3*, *SPPT*) dan alasan pelanggaran.
7. `Knowledge_management` (5 kolom) — NPK, Nama, Judul materi sharing, Tanggal, dan Waktu.

### 4.4 Implementasi Fitur Utama
- **Autentikasi & Filter Otomatis:** Login NPK + Password (`DDMMYY`) dengan opsi *Ingat Saya*, pemulihan sesi saat *Pull-to-Refresh*, dan penyetelan otomatis ke **Bulan Berjalan & Tahun Berjalan** saat aplikasi dibuka.
- **Dashboard 6 KPI & 7 Modul Lengkap:** Dashboard Eksekutif, Master Karyawan (termasuk *Resign Review Workflow* PPHK), Absensi (Mode Rekap & Mode Log Harian dengan paginasi 100 baris), SS (6 kartu pipeline reward), QCC (Detail Risalah PDCA), SP, KM (Otomatisasi skrip `.bat` + Input Manual + Ekspor 13 Sheet), serta Rekap PBK.
- **Antarmuka Kustom Lintas Perangkat:** Penggantian seluruh `alert()` bawaan menjadi modal kustom (`showAppAlert`) dan seluruh 25 `<select>` menjadi *Custom Dropdown* (Popover Desktop & *Bottom Sheet* Mobile), serta penguncian 1 kolom Nama di kiri (`sticky left-0`) dengan header tabel `z-35`/`z-45`.
- **Progressive Web App (PWA):** Menu **Download Aplikasi** terintegrasi di sidebar bawah KM lengkap dengan ikon D-PERFORM transparan, Service Worker (`sw.js`), dan panduan instalasi Mobile & Desktop.

### 4.5 Pengujian Sistem (*Black-Box Testing*)

| No | Skenario Pengujian | Input / Aksi | Hasil yang Diharapkan | Hasil Aktual | Status |
|---|---|---|---|---|---|
| 1 | Login sebagai Administrator HRD | NPK Admin + Password valid | Masuk ke dashboard, banner Admin tampil, dropdown 5 cabang aktif, filter otomatis ke Bulan & Tahun Berjalan | Sesuai harapan | **Lulus** |
| 2 | Login sebagai Kepala Cabang | NPK Kacab + Password `DDMMYY` | Masuk ke dashboard, dropdown cabang terkunci pada 1 cabang, tombol upload/edit/hapus tersembunyi, karyawan Resign tidak tampil | Sesuai harapan | **Lulus** |
| 3 | Login dengan kredensial salah | NPK valid + Password salah | Menampilkan pesan error pada kartu login tanpa memuat dashboard | Sesuai harapan | **Lulus** |
| 4 | Upload Master Karyawan campuran cabang | File `.xlsx` berisi baris `D660` & cabang luar Lampung | Baris luar Lampung dibersihkan otomatis sebelum kirim ke `IMPORT_EXCEL`; notifikasi jumlah baris dibersihkan tampil | Sesuai harapan | **Lulus** |
| 5 | Upload Data KM & Data SP | File `.csv`/`.xlsx` untuk `Knowledge_management` & `Data_SP` | Dikecualikan dari pembersihan 5 cabang; kolom `NAMA`/`TIME` KM yang kosong terisi otomatis | Sesuai harapan | **Lulus** |
| 6 | Edit & Hapus 1 baris data oleh Admin | Ubah data di Modal Edit lalu Simpan; Hapus via Modal Konfirmasi | Data terbarui di tabel lokal & Google Sheets via `UPDATE_ROW`/`DELETE_ROW`, cache server terinvalidasi | Sesuai harapan | **Lulus** |
| 7 | Ekspor Rekap KM (Filter Semua Cabang & Semua Bulan) | Klik *Ekspor Excel* pada menu KM | Mengunduh file `.xlsx` berisi Sheet 1 `Rekap_KM` dikelompokkan per cabang + 12 Sheet Bulanan (Jan–Des) | Sesuai harapan | **Lulus** |
| 8 | Scroll Tabel Horizontal & Vertikal di Mobile | Geser tabel ke kanan dan ke bawah di layar HP | Hanya 1 kolom Nama yang tetap terkunci di kiri; header tabel tetap di atas dan tidak tertimpa sel Nama | Sesuai harapan | **Lulus** |
| 9 | Pencarian & Ganti Filter Periode | Ketik kata kunci & ganti Bulan/Tahun | Pencarian berjalan mulus (*debounce* 180ms); hanya view aktif yang langsung di-render (*Lazy Render*) | Sesuai harapan | **Lulus** |
| 10 | Instalasi PWA & Pull-to-Refresh Mobile | Klik *Download Aplikasi* di sidebar & tarik layar ke bawah | Dialog/modal install PWA tampil dengan ikon D-PERFORM; *swipe down* me-reload aplikasi tanpa mengeluarkan sesi login | Sesuai harapan | **Lulus** |

### 4.6 Ringkasan Audit & Penguatan Keamanan serta Performa
Selama fase evaluasi akhir, dilakukan audit menyeluruh yang menghasilkan penguatan berikut:
- **Keamanan:** Isolasi `SECRET_TOKEN` & `API_URL` di Vercel Environment Variables, pengecualian seluruh file `.gs` melalui `.gitignore`, serta proteksi RBAC berlapis.
- **Performa:** Penghapusan 10 titik loop $O(N^2)$ (`rawRows.indexOf`) menjadi `Map` $O(1)$, penambahan *Lazy Rendering* per menu, *Stale-While-Revalidate* cache, *non-blocking sync indicator*, paginasi 100 baris Log Harian Absensi, *Split Loading* (`GET_DASHBOARD_LIGHT` + `GET_ATTENDANCE`), serta cache server 60 detik di `/api/proxy` + `CacheService` 5 menit di Apps Script.

---

## BAB V — PENUTUP

### 5.1 Kesimpulan
1. Aplikasi **D-PERFORM** berhasil mengintegrasikan 6 sumber data kinerja HR (Master Karyawan, Absensi, SS, QCC, SP, dan KM) ke dalam satu portal Web & PWA untuk 5 cabang resmi PT. Astra International Tbk – Daihatsu Sales Operation (DSO) Wilayah Lampung.
2. Penerapan RBAC, pembersihan otomatis 5 cabang saat upload (dengan pengecualian KM dan SP), serta alur tinjauan Resign PPHK menjaga integritas dan kerahasiaan data antar cabang.
3. Optimasi *Split Loading*, caching berlapis, *Lazy Rendering*, antarmuka kustom lintas perangkat, dan fitur PWA memastikan aplikasi ringan, cepat, serta nyaman digunakan di Android, iOS, maupun Desktop.

### 5.2 Saran Pengembangan
1. Apabila volume data presensi harian telah melampaui 15.000–20.000 baris per tahun, disarankan mempertimbangkan pembacaan langsung via **Google Sheets API v4 (`batchGet`)** atau migrasi penyimpanan transaksi ke basis data relasional seperti **PostgreSQL / Supabase**.
2. Menambahkan fitur log audit (*audit trail*) pencatatan siapa dan kapan terakhir melakukan upload atau edit data di sisi server.
3. Menambahkan notifikasi pengingat otomatis (*Web Push Notification* atau email terjadwal) untuk batas waktu pengumpulan data PBK bulanan di setiap cabang.

---

## DAFTAR PUSTAKA

1. Mozilla Developer Network (MDN). (2025). *Progressive Web Apps (PWAs) & Service Worker API Documentation*. Diakses dari `https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps`.
2. Google Developers. (2025). *Google Apps Script Reference — SpreadsheetApp & CacheService*. Diakses dari `https://developers.google.com/apps-script/reference/spreadsheet`.
3. Vercel Documentation. (2025). *Vercel Serverless Functions & Environment Variables*. Diakses dari `https://vercel.com/docs/functions`.
4. SheetJS Community Edition. (2025). *SheetJS Spreadsheet Data Toolkit Documentation*. Diakses dari `https://docs.sheetjs.com/`.
5. Tailwind Labs. (2025). *Tailwind CSS Responsive Design & Utility-First Documentation*. Diakses dari `https://tailwindcss.com/docs`.
6. Pressman, R. S., & Maxim, B. R. (2020). *Software Engineering: A Practitioner's Approach* (9th ed.). McGraw-Hill Education.

---

## DAFTAR LAMPIRAN

- **Lampiran 1:** *Product Requirements Document* (`docs/PRD_D-PERFORM.md`).
- **Lampiran 2:** *Technical Blueprint & SOP Serah Terima* (`docs/BLUEPRINT_D-PERFORM.md`).
- **Lampiran 3:** *Tangkapan Layar Antarmuka Aplikasi* (Halaman Login, Dashboard 6 KPI, Master Karyawan, Absensi, SS, QCC, SP, KM, Modal Acuan PBK, dan Tampilan Mobile PWA).
- **Lampiran 4:** *Contoh Output Ekspor Laporan Excel* (`Rekap_KM_*.xlsx` & `Rekap_Data_Acuan_PBK_*.xlsx`).
