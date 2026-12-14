# TECHNICAL BLUEPRINT & PANDUAN OPERASIONAL END-TO-END
# D-PERFORM — DAIHATSU HR & PERFORMANCE HUB

**Entitas:** PT. Astra International Tbk – Daihatsu Sales Operation (DSO) Wilayah Lampung  
**Platform:** Web Responsive + Progressive Web App (PWA) | **Hosting:** Vercel Serverless | **Database:** Google Sheets + Google Apps Script  

> [!IMPORTANT]
> **Keamanan Kredensial:** Seluruh nilai rahasia seperti `API_URL`, `SECRET_TOKEN`, dan `SPREADSHEET_ID` pada dokumen ini ditulis menggunakan *placeholder* (`<...>`). Jangan pernah menuliskan nilai produksi asli ke dalam kode frontend maupun repositori Git.

---

## 1. Gambaran Arsitektur Sistem

Aplikasi **D-PERFORM** menerapkan arsitektur *3-tier serverless* ringan tanpa memerlukan server VPS khusus:
1. **Presentation Layer (Browser / PWA):** HTML5 + Tailwind CSS + Vanilla JavaScript modular (`src/js/*.js`) + Service Worker (`sw.js`) + `localStorage` (*Stale-While-Revalidate* cache).
2. **API Gateway / Security Proxy Layer (Vercel Serverless Function):** `api/proxy.js` menerima seluruh permintaan `POST /api/proxy`, menyisipkan `SECRET_TOKEN` dari Environment Variables Vercel, mengelola *in-memory cache* 60 detik, serta menangani retry otomatis untuk error transient Google Drive.
3. **Backend Logic & Data Layer (Google Apps Script + Google Sheets):** Menjalankan autentikasi (`LOGIN`), *split loading* (`GET_DASHBOARD_LIGHT` + `GET_ATTENDANCE`), `CacheService` 5 menit, dan operasi CRUD (`UPDATE_ROW`, `DELETE_ROW`, `IMPORT_EXCEL`, `SYNC_SHEET`) terhadap 7 tab Google Sheets.

```mermaid
flowchart TD
    User["Pengguna (Admin HRD / Kepala Cabang)\nMobile Android, iOS, & Desktop"]
    PWA["Frontend Web & PWA\nindex.html + src/js/*.js + sw.js"]
    LocalCache["Browser Storage\nlocalStorage (Cache & Session)\nsessionStorage (PTR Session)"]
    Proxy["Vercel Serverless Proxy\n/api/proxy (api/proxy.js)\nInjeksi SECRET_TOKEN + Cache 60s"]
    GAS["Google Apps Script Web App\nCode.gs (doPost / doGet)\nCacheService 5 Menit + Split Loading"]
    Sheets["Google Sheets Database\n7 Tab: Username, Master_Karyawan,\nData_Kehadiran, Data_SS, Data_QCC,\nData_SP, Knowledge_management"]

    User -->|"Interaksi UI & Ekspor Excel (SheetJS)"| PWA
    PWA <-->|"Baca/Simpan Cache Instan"| LocalCache
    PWA -->|"POST /api/proxy (tanpa token)"| Proxy
    Proxy -->|"POST + SECRET_TOKEN + Retry"| GAS
    GAS <-->|"Batch Read/Write (getValues/setValues)"| Sheets
```

---

## 2. Alur Kerja Utama (*Sequence Flow*)

### 2.1 Autentikasi Login & Split Loading Data Dashboard

```mermaid
sequenceDiagram
    actor User as Pengguna (HRD / Kacab)
    participant UI as Frontend (auth.js / dashboard.js)
    participant Cache as localStorage
    participant Proxy as Vercel (/api/proxy)
    participant GAS as Google Apps Script
    participant Sheet as Google Sheets

    User->>UI: Input NPK + Password (DDMMYY) & Klik Masuk
    UI->>Proxy: POST { action: "LOGIN", username, password }
    Proxy->>GAS: POST + SECRET_TOKEN
    GAS->>Sheet: Baca tab Username & cocokkan kredensial
    Sheet-->>GAS: Data user + role + assignedBACodes
    GAS-->>Proxy: { success: true, user }
    Proxy-->>UI: Return profil user & RBAC
    UI->>UI: Set filter otomatis ke Bulan & Tahun Berjalan
    UI->>Cache: Cek dperform_cached_master_payload
    alt Cache lokal tersedia
        Cache-->>UI: Render instan dashboard (< 200ms)
    end
    UI->>Proxy: POST { action: "GET_DASHBOARD_LIGHT", year, month }
    Proxy->>GAS: Cek cache proxy 60s -> jika MISS teruskan ke GAS
    GAS->>Sheet: Baca 5 sheet ringan (atau ambil CacheService 5m)
    GAS-->>Proxy: Payload 5 tabel ringan
    Proxy-->>UI: Update tampilan aktif (Lazy Render)
    UI->>Proxy: Background POST { action: "GET_ATTENDANCE", year, month }
    Proxy->>GAS: Ambil Data_Kehadiran terfilter tahun aktif
    GAS-->>Proxy: Array Data_Kehadiran
    Proxy-->>UI: Gabung ke masterFullPayload & perbarui cache lokal
```

### 2.2 Upload Excel/CSV dengan Pembersihan Otomatis 5 Cabang DSO Lampung

```mermaid
sequenceDiagram
    actor Admin as Administrator HRD
    participant Modal as Frontend (modals.js + SheetJS)
    participant Filter as Validator (isLampungBranch)
    participant Proxy as Vercel (/api/proxy)
    participant GAS as Google Apps Script
    participant Sheet as Google Sheets

    Admin->>Modal: Pilih Target Sheet & File .xlsx/.csv
    Modal->>Modal: Baca workbook & normalisasi header via SCHEMAS.aliases
    loop Setiap baris data
        alt Target bukan KM dan bukan SP
            Modal->>Filter: Cek Kode BA / Cabang (D660-D664)
            Filter-->>Modal: Lolos (simpan) atau Tolak (bersihkan)
        else Target KM atau SP
            Modal->>Modal: Lewati pembersihan cabang (auto-lookup nama KM)
        end
    end
    alt Semua baris dibersihkan / kosong
        Modal-->>Admin: Tampilkan Custom Alert (proses dibatalkan)
    else Ada baris valid
        Modal->>Proxy: POST { action: "IMPORT_EXCEL", targetSheet, headers, dataRows }
        Proxy->>Proxy: Kosongkan proxyCacheStore (invalidasi cache)
        Proxy->>GAS: Teruskan payload + SECRET_TOKEN
        GAS->>Sheet: clearContents() & batch setValues()
        GAS->>GAS: clearDPerformCache() (hapus CacheService)
        GAS-->>Proxy: { success: true }
        Proxy-->>Modal: Notifikasi sukses + jumlah baris dibersihkan
    end
```

### 2.3 Ekspor Laporan Multi-Sheet (KM / Absensi / PBK)

```mermaid
sequenceDiagram
    actor User as Pengguna (Admin / Kacab)
    participant UI as Frontend (modals.js)
    participant Store as window.masterFullPayload
    participant XLSX as SheetJS (Browser)

    User->>UI: Klik tombol Ekspor Excel pada modul (mis. KM)
    UI->>Store: Ambil data sesuai hak akses RBAC & filter Cabang/Tahun
    UI->>UI: Kelompokkan karyawan per cabang (D660 -> D664)
    UI->>UI: Hitung rekap jumlah per tahun & per bulan (Jan-Des)
    UI->>XLSX: Buat Sheet 1 "Rekap_KM"
    alt Filter = Semua Bulan
        UI->>XLSX: Buat 12 Sheet Bulanan ("Januari" s/d "Desember")
    else Filter = Bulan Tertentu
        UI->>XLSX: Buat 1 Sheet Bulan terpilih
    end
    XLSX-->>User: Unduh berkas Rekap_KM_*.xlsx langsung di perangkat
```

---

## 3. Struktur Direktori Proyek

```text
daihatsu-hr-performance/
├── .gitignore                        # Mengecualikan *.gs, Code.gs, .env*, .vercel, scratch/
├── index.html                        # Kerangka SPA, sidebar, 8 view modul, & seluruh modal
├── manifest.json                     # Konfigurasi Web App Manifest PWA (nama, tema, ikon)
├── sw.js                             # Service Worker PWA (Network-First aset, Network-Only /api/)
├── vercel.json                       # Aturan routing rewrite Vercel untuk /api/proxy
├── PRD.md                            # PRD baseline awal proyek
├── api/
│   └── proxy.js                      # Serverless Proxy Vercel (injeksi token, cache 60s, retry)
├── assets/
│   └── icons/
│       ├── icon-512.png              # Ikon PWA transparan 512x512 (any & maskable)
│       ├── icon-192.png              # Ikon PWA transparan 192x192 & ikon sidebar
│       ├── apple-touch-icon.png      # Ikon home screen iOS 180x180
│       ├── favicon-32.png            # Favicon tab browser 32x32
│       └── daihatsu-logo.png         # Logo resmi Daihatsu Sahabatku (Login & Sidebar)
├── docs/
│   ├── PRD_D-PERFORM.md              # Dokumen 1: Product Requirements Document lengkap
│   ├── BLUEPRINT_D-PERFORM.md        # Dokumen 2: Blueprint Teknis & SOP Handover
│   ├── LAPORAN_PKL_D-PERFORM.md      # Dokumen 3: Laporan PKL / Dokumentasi Akademik
│   └── APPS_SCRIPT_SPLIT_CACHE.gs    # (Gitignored) Kode Google Apps Script produksi v2026.6.0
└── src/
    ├── css/
    │   └── style.css                 # Styling kustom, animasi modal/dropdown, sticky header, tipografi mobile
    └── js/
        ├── api.js                    # Skema 6 tabel (SCHEMAS), callBackendAPI, RBAC cabang, local edits
        ├── ui-components.js          # Custom Dialog (alert/confirm), Custom Dropdown Engine, Pull-to-Refresh
        ├── auth.js                   # Login, Logout, Remember Me, pemulihan sesi PTR, RBAC init
        ├── navigation.js             # Sidebar, switchView, debounce, filter Cabang/Bulan/Tahun, readiness widget
        ├── dashboard.js              # loadBackendDashboardData (split loading + SWR), kalkulasi KPI, lazy render
        ├── employee.js               # Render & filter seluruh tabel modul (Master, Absensi, SS, QCC, SP, KM, PBK)
        ├── modals.js                 # Upload Excel + auto-cleaning, Ekspor Excel multi-sheet, CRUD modal, Resign PPHK
        ├── pwa.js                    # Registrasi Service Worker, beforeinstallprompt, modal panduan Mobile & Desktop
        └── main.js                   # Entry point aplikasi (checkAutoLogin & resize handler)
```

---

## 4. Desain Basis Data & Penyimpanan

### 4.1 Tab Google Sheets (7 Tab Resmi)

| No | Nama Tab Sheet | Kunci Utama / Relasi | Jumlah Kolom | Deskripsi & Aturan Khusus |
|---|---|---|---|---|
| 1 | `Username` | `Username` (NPK) | 5 | Menyimpan kredensial (`Username`, `Password` / DDMMYY, `Nama_Lengkap`, `Role`, `Business area`). |
| 2 | `Master_Karyawan` | `Personnel no.` (NPK) | 19 | Profil pegawai SAP (`Personnel no.`, `P.subarea`, `Wilayah`, `Contract`, `Name`, `Name of organizational unit`, `Job Title`, `Last name`, `D.o.birth`, `Gender text`, `Religious denomination`, `PS group`, `Lvl`, `Date`, `P0001-STEXT`, `Business area`, `Status_Karyawan`, `Tanggal_Resign`, `Alasan_Resign`). |
| 3 | `Data_Kehadiran` | `NPK` + `Date` | 19 | Log presensi harian (`NPK`, `Employee Name`, `Wilayah`, `Cabang`, `Date`, `Date/Time Clock In`, `Date/Time Clock Out`, `Durasi Kerja (Work Hours)`, geofencing, `Keterangan`). |
| 4 | `Data_SS` | `Registrasi` / `NPK` | 21 | Usulan ide Kaizen (`No`, `Registrasi`, `Nama`, `NPK`, `Wilayah`, `Cabang`, `Kode BA`, `Bagian`, `Tema`, `Fasilitator`, `Diterima Bulan`, `Kategori`, AstraPay, `Status Reward`, `Reward`, `No.Berita Acara`, `No.BPH`, `Distribusi Reward`, `Keterangan`). |
| 5 | `Data_QCC` | `No.Registrasi` / `Nama Tim` | 29 | Gugus kendali mutu (`No`, `No.Registrasi`, `Nama Tim`, `Wilayah/Divisi`, `Cabang/Departemen`, `Kode BA`, `Bagian`, `Fasilitator`, `Leader`, `Anggota 1`–`7`, `Tema`, `Kategori`, `Status`, `Pendaftaran diterima`, `L 1-8 diterima`, `Langkah 1-3`, `Langkah 1-5`, `No.Berita Acara`, `Status Reward`, `No.BPH`, `Tahun Konvensi`, `Kelengkapan Risalah`). |
| 6 | `Data_SP` | `NPK` | 5 | Catatan disiplin (`NPK`, `Nama`, `Kode BA`, `Tingkat SP`, `Alasan`). Dikecualikan dari *auto-cleaning* 5 cabang. |
| 7 | `Knowledge_management` | `NPK` + `JUDUL` | 5 | Repositori pengetahuan (`NPK`, `NAMA`, `JUDUL`, `TANGGAL`, `TIME`). Dikecualikan dari *auto-cleaning* 5 cabang. |

### 4.2 Penyimpanan Sisi Klien (*Browser Storage*)

| Storage | Key | Fungsi |
|---|---|---|
| `localStorage` | `dperform_auth_session` | Menyimpan sesi login jika checkbox **Ingat Saya** dicentang. |
| `localStorage` | `dperform_cached_master_payload` | Cache data dashboard untuk *Stale-While-Revalidate* & fallback offline. |
| `localStorage` | `dperform_pending_resign_review` | Daftar karyawan aktif yang tidak muncul di berkas Master baru (*pending review* Admin). |
| `localStorage` | `dperform_local_edits_v1` | Buffer lokal perubahan edit/hapus sementara sebelum sinkronisasi penuh. |
| `sessionStorage` | `dperform_temp_reload_user` | Menjaga sesi login tetap aktif saat pengguna melakukan *Pull-to-Refresh* di mobile. |
| Cache API (PWA) | `d-perform-pwa-v21` | Cache aset statis App Shell (HTML, CSS, JS, Ikon) oleh `sw.js`. |

---

## 5. Panduan Teknis Pembuatan & Deployment End-to-End

### Langkah 1 — Persiapan Database Google Sheets
1. Buat Google Spreadsheet baru dengan tepat **7 tab** sesuai nama pada Bagian 4.1 (`Username`, `Master_Karyawan`, `Data_Kehadiran`, `Data_SS`, `Data_QCC`, `Data_SP`, `Knowledge_management`).
2. Isi baris 1 setiap tab dengan header kolom baku (bisa diunduh langsung dari tombol **Unduh Format Kosong** di aplikasi).
3. Pada tab `Username`, tambahkan minimal 1 akun Admin (`Role: Admin`, `Business area: ALL`) dan akun Kepala Cabang (`Role: Kacab`, `Business area: D660` s/d `D664`).
4. Catat `<SPREADSHEET_ID>` dari URL Google Sheets (`https://docs.google.com/spreadsheets/d/<SPREADSHEET_ID>/edit`).

### Langkah 2 — Setup Backend Google Apps Script
1. Di Google Sheets, buka menu **Extensions → Apps Script**.
2. Salin kode dari file lokal `docs/APPS_SCRIPT_SPLIT_CACHE.gs` ke `Code.gs`.
3. Isi konstanta `SPREADSHEET_ID = "<SPREADSHEET_ID>"` dan `APP_SECRET_TOKEN = "<SECRET_TOKEN>"` (buat string acak panjang minimal 24 karakter).
4. Klik **Deploy → New deployment → Web app**:
   - **Execute as:** `Me` (pemilik spreadsheet)
   - **Who has access:** `Anyone` (keamanan dijaga oleh validasi `APP_SECRET_TOKEN` pada `doPost`)
5. Salin URL Web App (`https://script.google.com/macros/s/<DEPLOYMENT_ID>/exec`) sebagai `<APPS_SCRIPT_WEBAPP_URL>`.

### Langkah 3 — Konfigurasi Environment Variables & Deploy di Vercel
1. Hubungkan repositori GitHub `daihatsu-hr-performance` ke proyek baru di **Vercel Dashboard**.
2. Buka **Settings → Environment Variables** dan tambahkan:
   - `API_URL` = `<APPS_SCRIPT_WEBAPP_URL>`
   - `SECRET_TOKEN` = `<SECRET_TOKEN>` (harus 100% sama dengan `APP_SECRET_TOKEN` di `Code.gs`)
3. Pastikan **Framework Preset** = `Other` (Static HTML + Serverless Function di folder `api/`).
4. Klik **Deploy**. Vercel otomatis mengaktifkan HTTPS (syarat wajib PWA) dan mengekspos `/api/proxy`.

### Langkah 4 — Verifikasi Lokal (Opsional)
- Untuk cek sintaks seluruh modul JavaScript sebelum commit:
  ```powershell
  node -e "const fs=require('fs'), vm=require('vm'); ['src/js/api.js','src/js/ui-components.js','src/js/auth.js','src/js/navigation.js','src/js/dashboard.js','src/js/employee.js','src/js/modals.js','src/js/pwa.js','src/js/main.js','sw.js'].forEach(f=>new vm.Script(fs.readFileSync(f,'utf8'),{filename:f})); console.log('ALL OK');"
  ```

---

## 6. Checklist Go-Live & Pengujian End-to-End

- [ ] `API_URL` dan `SECRET_TOKEN` sudah terpasang di Environment Variables Vercel (*Production*).
- [ ] Login Admin berhasil dan menampilkan dropdown seluruh 5 cabang (`D660`–`D664` + `Semua Cabang`).
- [ ] Login Kepala Cabang berhasil, dropdown cabang terkunci pada 1 cabang, tombol upload/edit/hapus tersembunyi, dan karyawan *Resign* tidak tampil.
- [ ] Filter default saat pertama buka otomatis memilih **Bulan Berjalan** & **Tahun Berjalan**.
- [ ] Upload file Excel berisi campuran cabang Lampung & luar Lampung ke `Master_Karyawan` membersihkan baris non-Lampung secara otomatis.
- [ ] Upload file KM dan SP tetap berjalan tanpa pembersihan cabang.
- [ ] Edit & Hapus 1 baris data oleh Admin langsung terupdate di Google Sheets dan tercermin setelah reload.
- [ ] Ekspor Excel per modul, Rekap KM (13 sheet saat *Semua Bulan*), dan Rekap PBK menghasilkan file `.xlsx` valid.
- [ ] Aplikasi dapat di-install sebagai PWA di Android Chrome, Desktop Chrome/Edge, serta iOS Safari (*Add to Home Screen*).
- [ ] Uji tampilan Mobile: dropdown memakai *Bottom Sheet*, tabel mengunci 1 kolom **Nama** di kiri, header tabel *sticky* di atas tanpa tertimpa nama, dan *Pull-to-Refresh* berfungsi tanpa ter-logout.

---

## 7. SOP Serah Terima (*Handover*) & Operasional Tim Internal / IT

### 7.1 Kebijakan Kredensial & Rotasi Kunci Produksi
> [!IMPORTANT]
> Segera setelah serah terima proyek, tim IT/HRD internal **wajib** mengganti `SECRET_TOKEN` dan kata sandi akun Admin bawaan proyek.

1. **Mengganti `SECRET_TOKEN`:**
   - Buat token acak baru (minimal 32 karakter alfanumerik).
   - Perbarui nilai `APP_SECRET_TOKEN` di Google Apps Script (`Code.gs`), lalu **Deploy → Manage deployments → New version**.
   - Perbarui variabel `SECRET_TOKEN` di **Vercel Dashboard → Settings → Environment Variables**, lalu lakukan **Redeploy**.
2. **Mengelola Akun Pengguna:**
   - Tambah/ubah/nonaktifkan akun langsung melalui tab `Username` di Google Sheets (tanpa perlu menyentuh kode aplikasi).
   - Disarankan menggunakan password unik non-tanggal-lahir untuk akun dengan peran `Admin`.

### 7.2 Pemeliharaan Rutin
- **Backup Bulanan:** Gunakan fitur **Ekspor Master Workbook 6-in-1** atau menu **File → Download → Microsoft Excel (`.xlsx`)** di Google Sheets setiap akhir bulan sebelum siklus upload massal.
- **Arsip Data Kehadiran Tahunan:** Jika baris pada tab `Data_Kehadiran` telah melebihi `15.000` baris (multi-tahun), pindahkan data tahun sebelumnya ke spreadsheet arsip agar kecepatan baca Google Apps Script tetap optimal.
- **Update Cache PWA:** Setiap kali melakukan perubahan pada file `index.html`, `src/css/style.css`, atau `src/js/*.js`, naikkan nomor versi `CACHE_NAME` di `sw.js` (misal `d-perform-pwa-v21` → `d-perform-pwa-v22`) agar perangkat mobile otomatis mengambil versi terbaru.

### 7.3 Tabel Troubleshooting Cepat

| Gejala / Error | Kemungkinan Penyebab | Langkah Solusi |
|---|---|---|
| *"Akses ditolak: Token autentikasi tidak valid"* | Nilai `SECRET_TOKEN` di Vercel tidak sama dengan `APP_SECRET_TOKEN` di Apps Script. | Samakan kedua nilai, buat *New version* deployment di Apps Script, lalu Redeploy Vercel. |
| *"API_URL belum diset di Vercel Environment Variables"* | Variabel `API_URL` kosong atau belum di-redeploy. | Set `API_URL` ke URL Web App `/exec` di Vercel Settings, lalu Redeploy. |
| *"Server Google Apps Script sedang sibuk (Unable to open file)"* | Gangguan sementara Google Drive / cold start Apps Script. | Tunggu beberapa detik lalu lakukan *Pull-to-Refresh*; pastikan URL di `API_URL` berakhiran `/exec` dan akses Web App = `Anyone`. |
| Perubahan tampilan terbaru belum muncul di HP (PWA) | Browser/PWA masih memuat versi cache Service Worker lama. | Pastikan `CACHE_NAME` di `sw.js` sudah dinaikkan, lalu lakukan *swipe reload* (Pull-to-Refresh) 1–2 kali. |
| Semua baris ditolak saat Upload Excel | Kode BA / nama cabang pada file bukan termasuk 5 cabang resmi DSO Lampung (`D660`–`D664`). | Periksa kolom `Business area` / `Kode BA` / `Cabang` pada berkas Excel; pastikan sesuai 5 cabang DSO Lampung (kecuali KM & SP). |
| Data karyawan baru tidak muncul di akun Kacab | Kode BA karyawan belum cocok dengan cabang Kacab atau `Status_Karyawan` = `Resign`. | Cek kolom `Business area` (`D660`–`D664`) dan `Status_Karyawan` (`Aktif`) di tab `Master_Karyawan`. |
