# Studio Garasi Kosong — Printing Management System (Panduan)

Aplikasi ERP operasional percetakan, digital printing, desain grafis, dan advertising untuk **Studio Garasi Kosong** (Palembang).

## 1. Informasi Proyek Firebase
- **Project ID**: `single-facet-jl37k`
- **Firestore Database ID**: `ai-studio-fbdd30f6-9fd4-4c14-853e-d7cea025ed33`
- **Storage Bucket**: `single-facet-jl37k.firebasestorage.app`
- **Owner Bootstrap Email**: `garasikosong2205@gmail.com`
- **Aturan Firestore**: `firestore.rules` (sudah diterapkan ke proyek)
- **Aturan Storage**: `storage.rules` (salin/terapkan di Firebase Console setelah Storage diaktifkan)
- **Indeks Komposit**: `firestore.indexes.json`

## 2. Langkah Aktivasi Manual di Firebase Console
1. **Login Owner Pertama**:
   - Buka aplikasi, klik **Masuk Owner dengan Google**, dan gunakan akun terverifikasi `garasikosong2205@gmail.com`.
   - Sistem otomatis menginisialisasi profil usaha Studio Garasi Kosong, 8 role, dan matriks hak akses default.
2. **Aktifkan Login Staf (Username & Password)**:
   - Buka Firebase Console proyek `single-facet-jl37k` → **Authentication → Sign-in method**.
   - Aktifkan provider **Email/Password** lalu klik **Save** (aplikasi tidak menyediakan tombol registrasi publik).
   - Username staf dipetakan secara internal ke `<username>@sgk.studiogarasikosong.local`; staf tetap login menggunakan username dan password.
3. **Aktifkan Firebase Storage (Opsional untuk Unggah File Desain Langsung)**:
   - Buka **Storage → Get started** di Firebase Console.
   - Terapkan isi file `storage.rules` pada tab **Rules**.
   - Jika Storage belum aktif, unggah logo usaha otomatis disimpan terkompresi (≤ 200 KB) dan file desain tetap dapat ditautkan melalui tab **Tautan HTTPS** (misalnya Google Drive).
4. **Catatan Reset Password Paksa (Starter Tier vs Blaze)**:
   - Pada paket gratis (Starter Tier), jika staf memakai alias internal tanpa email pemulihan, tombol **Reset Password** akan mengaktifkan flag *wajib ganti password saat login berikutnya*. Untuk reset paksa password oleh Owner tanpa email pemulihan, nonaktifkan akun lama dan buat kredensial baru, atau tingkatkan proyek ke **Blaze** dengan Cloud Functions.

## 3. Panduan Singkat Penggunaan
### Owner / Admin
- **Katalog Produk**: Buka **Pengaturan → Mesin & Harga Bahan → Muat 30 Template Produk Standar** untuk mengisi katalog Desain Grafis, Digital Printing, dan Advertising.
- **Manajemen Staf**: Buka **Pengaturan → Pengguna & Hak Akses → Tambah User Baru**. Staf wajib mengganti password sementara saat login pertama.
- **Data Contoh (Opsional)**: Database dimulai kosong tanpa data dummy. Buka **Pengaturan → Backup & Keamanan → Muat Data Contoh** untuk mencoba alur aplikasi; klik **Hapus Semua Data Contoh** untuk membersihkannya tanpa menyentuh data asli.
- **Backup & Restore**: Unduh backup JSON berkala dari **Pengaturan → Backup & Keamanan**.

### Kasir / CS
- Tekan **F2** (di luar kolom input) untuk membuka **Kasir / Order Baru**.
- Pilih pelanggan (atau **+ Pelanggan Baru**), masukkan item cetakan (mendukung 10 satuan hitung, termasuk `m²` dengan konversi `m/cm/mm` otomatis), lalu pilih status **LUNAS**, **DP / Panjar**, atau **Tempo**.
- Klik **SIMPAN & CETAK NOTA (F9)** untuk membuat Order, Invoice, dan SPK secara atomik sekaligus membuka pratinjau cetak.

### Desainer & Operator Produksi
- Buka **Antrian Produksi & SPK** (tampilan Kanban 4 tahap atau Tabel, mendukung 13 status lengkap).
- Klik kartu SPK untuk menugaskan desainer/operator/mesin, mengunggah/menautkan file desain, menandai ACC pelanggan, serta **mengonfirmasi pemakaian bahan aktual** (stok gudang hanya berkurang saat dikonfirmasi di sini).

### Gudang & Finance
- **Stok Bahan**: Gunakan **[F7]** untuk scan barcode, catat **+ Masuk / - Pakai**, buat **Pembelian Bahan (PO)** (menghitung harga rata-rata tertimbang otomatis), dan lakukan **Stock Opname**.
- **Laporan Keuangan**: Memisahkan **Pendapatan Ditagihkan (Omzet)** dan **Uang Benar-benar Diterima (Kas Masuk)** agar DP dan pelunasan tidak pernah terhitung ganda. Gunakan tab **Piutang / Pelunasan** untuk mencatat pembayaran susulan, serta tombol **Excel / PDF / Cetak** untuk ekspor laporan.

## 4. Ringkasan Status Fitur
- **Tersedia & Terintegrasi**: 7 modul ERP lengkap, autentikasi tanpa registrasi publik, RBAC 8 role × 10 modul × 8 aksi, transaksi atomik Firestore dengan proteksi idempotency, anti-double-count pembayaran, pemotongan stok hanya saat konfirmasi pemakaian/mutasi, 13 status SPK, cetak nota/surat jalan/SPK massal/laporan, barcode Code-128 SVG, export Excel/PDF, import pelanggan Excel/CSV, backup/restore JSON, audit log, dan `firestore.rules` ter-deploy.
- **Memerlukan Konfigurasi Eksternal Pengguna**: Aktivasi provider Email/Password di Firebase Console (untuk login staf), aktivasi Firebase Storage + `storage.rules` (untuk unggah file desain langsung), serta peningkatan Blaze/Cloud Functions apabila membutuhkan reset password paksa oleh admin tanpa email pemulihan.
