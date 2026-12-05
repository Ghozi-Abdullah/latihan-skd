# Latihan SKD CPNS 2026

Website statis untuk persiapan Seleksi Kompetensi Dasar (SKD) CPNS 2026: latihan soal per materi, try out ala CAT BKN dengan timer, pembahasan setiap jawaban, dan jadwal belajar harian dengan to-do list.

Semua berjalan di browser (HTML + CSS + JavaScript murni) tanpa proses build, jadi bisa langsung di-hosting di **GitHub Pages**. Tanpa pengaturan apa pun, situs berjalan dalam **mode tamu**: progres tersimpan di browser masing-masing. Bila ingin ada akun pengguna, admin, peringkat, dan tanding online, sambungkan ke Supabase (gratis) lewat panduan [Mengaktifkan akun online](#mengaktifkan-akun-online).

## Fitur

| Halaman | Isi |
|---|---|
| **Beranda** | Hitung mundur ke SKD, to-do hari ini (bisa dicentang), peta 110 soal, passing grade, tanggal penting |
| **Latihan** | Pilih subtes (TWK/TIU/TKP), materi, dan jumlah soal. Jawaban langsung dibahas. Ada mode "ulangi soal yang salah" |
| **Arena** | Enam permainan belajar: Benar atau Bohong (fakta TWK dengan "kebohongan" yang nyaris sama), Kartu Kembar (memori pasangan fakta), Seberapa Yakin? (jawab lalu pasang tingkat keyakinan), Arena Eliminasi (lawan 5 rival, skor terendah tersingkir tiap babak), Tangga TKP (urutkan pilihan dari skor 5 ke 1), Kilat 60 (hitung cepat). Ada XP, level, lencana, efek suara, dan jembatan keledai untuk setiap fakta. Bila akun online aktif: **Arena Online** (cari lawan otomatis atau tantang pengguna yang sedang di Arena, 7 soal yang sama untuk semua pemain, kursi kosong diisi bot, rating Elo) dan **Tantangan Harian** (10 soal yang sama untuk semua orang tiap hari, ada papan skornya) |
| **Try Out** | Simulasi CAT: 110 soal / 100 menit (atau mini 55 soal / 50 menit), panel nomor soal, tanda ragu-ragu, kumpul otomatis saat waktu habis, skor sesuai ketentuan BKN, pembahasan dengan filter salah/ragu/kosong |
| **Jadwal** | Rencana 63 hari (1 Des 2026 – 1 Feb 2027) dalam 4 fase, 229 tugas harian dengan tombol langsung ke latihan yang sesuai, plus pengingat tahapan resmi (pendaftaran, sanggah, kartu ujian) |
| **Masuk / Akun** *(online)* | Daftar dengan username dan kata sandi, progres tersimpan di server dan ikut ke perangkat mana pun. Bisa ganti akun di satu perangkat; progres mode tamu bisa dipindahkan ke akun |
| **Peringkat** *(online)* | Paling rajin (tugas jadwal selesai × 10 + hari belajar × 5), paling rajin minggu ini, rating Arena, dan skor Tantangan Harian |
| **Admin** *(online)* | Daftar pengguna, jadikan admin, nonaktifkan, reset kata sandi, reset progres, hapus akun; pengumuman di Beranda; soal tambahan TWK/TIU/TKP; buka/tutup pendaftaran dan kode undangan; riwayat tanding |
| **Statistik** | Grafik skor try out, akurasi per materi (terlemah di atas), riwayat, ekspor/impor progres |
| **Sumber** | Kisi-kisi resmi, jadwal resmi seleksi, tautan sumber belajar dari instansi pemerintah, dan kanal video pembahasan pihak ketiga |

**Bank soal**
- TWK: 154 soal (Pancasila 20, UUD 1945 28, NKRI 17, Bhinneka Tunggal Ika 13, nasionalisme 20, integritas 17, bela negara 16, bahasa Indonesia 23). Termasuk soal kasus bergaya SKD 2024–2026: penerapan pasal dan kewenangan lembaga negara, sejarah dan relevansinya kini, netralitas ASN, kedaulatan digital, serta literasi bacaan.
- TIU verbal: 65 soal bank (silogisme 20, penalaran induktif 28 termasuk memperkuat/memperlemah argumen dan asumsi, analitis 17), ditambah generator silogisme dan analitis.
- TIU **dibuat otomatis** setiap kali, lengkap dengan pembahasan:
  - Verbal: silogisme kategoris (2–3 premis) dan proposisional, ingkaran, kontraposisi; analitis urutan duduk, jadwal, antrean, dan meja bundar.
  - Numerik: berhitung, deret angka (termasuk deret huruf, prima, +a/−b, dua suku kosong), perbandingan kuantitatif 5 pilihan (termasuk tiga data, soal bersyarat, dan jebakan domain), soal cerita.
  - Figural: serial (termasuk pencerminan dan titik yang bergerak di keliling persegi), analogi, penalaran matriks 3×3 dan 2×2.
- TKP: 127 soal (20–23 per aspek: pelayanan publik, jejaring kerja, sosial budaya, adaptasi TIK, profesionalisme, antiradikalisme) dengan skor 1–5 per pilihan. Pada 54 soal terbaru, panjang pilihan dibuat seimbang agar jawaban terbaik tidak bisa ditebak dari pilihan yang paling panjang.

**Animasi pembahasan.** Setelah menjawab di Latihan (dan di ulasan try out yang sudah selesai), tombol "Lihat animasi pembahasan" memutar ilustrasi langkah demi langkah: gambar yang berputar atau dicerminkan, titik yang berpindah, selisih deret yang muncul satu per satu, diagram himpunan untuk silogisme, rantai jika–maka, tabel kebenaran, susunan kursi dan meja bundar, mobil yang berpapasan, serta tangga skor TKP. Animasi tidak pernah muncul saat try out sedang berjalan.

**Kartu fakta TWK** (`fakta-twk.js`): 73 fakta dalam 5 kelompok (pasal UUD, perumusan dasar negara, sejarah pergerakan, bela negara & ASN, kata baku). Tiap fakta punya pernyataan benar, versi "bohong" yang nyaris sama, dan cara mengingatnya. Fakta yang pernah salah dimunculkan lebih sering.

**Kunci jawaban diperiksa mesin.** Silogisme (generator maupun bank) diuji dengan diagram Venn dan tabel kebenaran. Soal analitis diuji dengan mencoba semua susunan yang mungkin, termasuk memastikan setiap pengecoh memang salah. Perbandingan kuantitatif memastikan pilihan relasi khusus pasti salah, kecuali bila memang menjadi kunci. Soal yang kuncinya tidak tunggal dibuang dan dibuat ulang.

**Komposisi try out** mengikuti estimasi dari riset pola soal, karena BKN tidak mengumumkan jumlah soal per sub-materi. TWK: empat konsensus 9, bela negara dan nasionalisme 10, integritas 5, bahasa 6. TIU: verbal 10, numerik 15, figural 10. TKP: 7–8 per aspek. Angkanya bisa diubah di `TWK_W`, `TIU_W`, dan `TKP_W` pada `app.js`.

Semua soal ditulis orisinal mengikuti kisi-kisi, bukan salinan soal BKN.

**Desain**: konsep buku catatan belajar — to-do harian di kertas berpetak dengan aksen stabilo kuning, sapaan sesuai waktu, hitungan hari belajar beruntun (streak), cincin progres harian, konfeti saat to-do beres atau lolos passing grade, dan tab menu bawah ala aplikasi di HP. Huruf Plus Jakarta Sans dengan skala *golden ratio* (φ = 1,618): 13,4 · 17 · 21,6 · 27,5 · 44,5 · 72 px, tinggi baris 1,618, kotak kertas 27,5 px, spasi kelipatan φ, dan grid kolom 1,618 : 1. Mendukung mode gelap otomatis.

## Struktur folder

```
.
├── index.html              # kerangka halaman
├── .nojekyll               # agar GitHub Pages tidak memproses ulang file
├── assets/
│   ├── css/style.css       # tampilan (skala golden ratio)
│   └── js/
│       ├── bank-twk.js     # bank soal TWK
│       ├── bank-tiu.js     # bank soal TIU verbal
│       ├── bank-tkp.js     # bank soal TKP
│       ├── generator.js    # generator soal TIU numerik & figural (SVG)
│       ├── generator-verbal.js # generator silogisme & analitis (kunci diverifikasi)
│       ├── fakta-twk.js    # kartu fakta TWK untuk permainan Arena
│       ├── anim.js         # animasi pembahasan
│       ├── arena.js        # halaman Arena (permainan belajar)
│       ├── jadwal.js       # jadwal belajar harian
│       ├── app.js          # logika aplikasi
│       ├── config.js       # ← isi URL & kunci Supabase di sini (opsional)
│       ├── cloud.js        # penghubung ke Supabase (akun, data, realtime)
│       ├── online.js       # halaman Masuk, Akun, Peringkat, Admin
│       ├── arena-online.js # tanding online, bot, Tantangan Harian, efek suara
│       └── vendor/supabase.js # pustaka supabase-js v2 (MIT), dimuat hanya bila online aktif
├── supabase/setup.sql      # skrip database: tabel, keamanan (RLS), fungsi admin
└── README.md
```

## Menjalankan di komputer

Cukup buka `index.html` di browser (klik dua kali). Atau jalankan server lokal:

```bash
python3 -m http.server 8000
# buka http://localhost:8000
```

## Deploy ke GitHub Pages

1. Buat repository baru di GitHub, misalnya `latihan-skd`.
2. Unggah semua isi folder ini (termasuk file `.nojekyll`) ke repository. Lewat terminal:
   ```bash
   git init
   git add .
   git commit -m "Latihan SKD CPNS 2026"
   git branch -M main
   git remote add origin https://github.com/USERNAME/latihan-skd.git
   git push -u origin main
   ```
   Atau lewat web: **Add file → Upload files**, lalu seret semua file dan folder.
3. Buka **Settings → Pages**. Pada *Build and deployment*, pilih **Source: Deploy from a branch**, branch **main**, folder **/ (root)**, lalu **Save**.
4. Tunggu 1–2 menit. Situs aktif di `https://USERNAME.github.io/latihan-skd/`.

> Dalam mode tamu, progres (centang jadwal, riwayat try out, statistik) disimpan di `localStorage` browser masing-masing dan bisa dipindahkan lewat **Statistik → Ekspor/Impor**. Dengan akun online, progres tersimpan di server.

## Mengaktifkan akun online

Fitur akun, admin, peringkat, dan tanding online memakai [Supabase](https://supabase.com) (paket gratis cukup). Lakukan sekali saja, sekitar 10 menit.

1. **Buat proyek.** Daftar di supabase.com (bisa lewat **Continue with GitHub**), buat organisasi dengan paket **Free**, lalu **New project**. Isi nama (misalnya `latihan-skd`), buat kata sandi database (simpan baik-baik, tidak dipakai di situs), dan pilih region **Asia-Pacific**. Di bagian *Data access*, **Enable Data API** wajib dicentang; dua opsi lainnya boleh dibiarkan kosong karena skrip di langkah 2 sudah mengatur izin dan RLS sendiri. *Connect GitHub* tidak perlu. Klik **Create new project**, lalu tunggu 1–2 menit.
2. **Jalankan skrip database.** Buka **SQL Editor → New query**, tempel seluruh isi `supabase/setup.sql`, lalu klik **Run**. Harus muncul *Success*. Skrip ini aman dijalankan ulang bila nanti ada versi baru.
3. **Matikan konfirmasi email.** Buka **Authentication → Sign In / Providers → Email**, matikan **Confirm email**, lalu **Save**. Pastikan **Allow new users to sign up** tetap menyala. Akun di situs ini hanya memakai username, jadi tidak ada email yang dikirim.
4. **Biarkan realtime publik menyala.** Di **Realtime → Settings**, pastikan **Allow public access to channels** tetap *Enabled* (bawaannya memang begitu). Tanding online memakai saluran ini.
5. **Salin alamat dan kunci.** Klik tombol **Connect** di atas dasbor untuk menyalin **Project URL** (`https://xxxx.supabase.co`). Lalu buka **Project Settings → API Keys** dan salin **Publishable key** (`sb_publishable_…`). Proyek lama yang belum punya kunci ini bisa memakai kunci **anon** di tab *Legacy*, tetapi Supabase akan menghentikan kunci lama, jadi sebaiknya buat publishable key.
6. **Isi `assets/js/config.js`:**
   ```js
   window.SKD_CONFIG = {
     SUPABASE_URL: 'https://xxxx.supabase.co',
     SUPABASE_KEY: 'sb_publishable_xxxxxxxx',
     EMAIL_DOMAIN: 'akun.latihanskd.app'
   };
   ```
   **Jangan pernah** menaruh *secret key* atau *service_role* di sini; file ini bisa dibaca siapa saja. Kunci publishable memang aman di browser karena semua tabel dilindungi Row Level Security dari `setup.sql`.
7. **Unggah ulang** `config.js` ke GitHub, tunggu 1–2 menit.
8. **Daftar akun pertama.** Buka situs → tombol **Masuk** di kanan atas → **Daftar akun baru**. **Akun pertama otomatis menjadi admin.** Setelah itu menu **Halaman admin** muncul di halaman Akun.

**Tugas admin sehari-hari**
- *Pengguna lupa kata sandi:* Admin → Pengguna → **Reset sandi**, lalu berikan sandi sementara kepada pemiliknya. Pengguna bisa menggantinya di halaman Akun.
- *Grup tertutup:* Admin → Pendaftaran → isi **kode undangan** (pendaftar wajib memasukkannya) atau tutup pendaftaran.
- *Soal tambahan* dari admin langsung muncul di Latihan, Try Out, dan permainan latihan Arena untuk semua pengguna yang masuk. Arena Online dan Tantangan Harian hanya memakai bank soal bawaan agar soalnya sama di semua perangkat.

**Catatan penting**
- Proyek gratis Supabase **dijeda setelah 7 hari tanpa aktivitas**. Bila situs tiba-tiba tidak bisa masuk, buka dasbor Supabase lalu klik **Restore project**. Selama dijeda, situs tetap bisa dipakai dalam mode tamu.
- `EMAIL_DOMAIN` hanya dipakai untuk membentuk alamat internal `username@domain` yang tidak pernah dikirimi email. Jangan diubah setelah ada pengguna, karena akun lama tidak akan bisa masuk.
- Skor Arena dan Tantangan Harian dihitung di browser pemain. Ini cukup untuk latihan bersama teman atau kelas, tetapi bukan sistem anti-curang untuk kompetisi berhadiah.
- Bila `config.js` dikosongkan lagi, situs kembali ke mode tamu tanpa error.

## Menambah atau mengubah soal

**TWK / TIU verbal** (`bank-twk.js`, `bank-tiu.js`):

```js
{ id: `twk-pan-09`, sub: `Pancasila`,
  q: `Teks soal…`,
  o: [`pilihan 1`, `pilihan 2`, `pilihan 3`, `pilihan 4`, `pilihan 5`],
  a: 0,                       // indeks jawaban benar (0–4)
  p: `Pembahasan…` },
```

**TKP** (`bank-tkp.js`) — setiap pilihan diberi skor 1–5 (masing-masing dipakai sekali):

```js
{ id: `tkp-pel-09`, sub: `Pelayanan Publik`,
  q: `Situasi…`,
  o: [[`sikap terbaik`, 5], [`…`, 4], [`…`, 3], [`…`, 2], [`…`, 1]],
  p: `Pembahasan…` },
```

Catatan:
- `id` harus unik. `sub` menentukan materi; nama baru otomatis muncul sebagai pilihan materi.
- Pilihan jawaban diacak saat tampil, jadi **pembahasan jangan menyebut huruf** (A/B/C); sebut isinya.
- `**teks**` menjadi tebal, baris baru pakai `\n`.

## Mengubah jadwal

Edit `assets/js/jadwal.js`: daftar topik TWK/TIU/TKP, tanggal fase, dan pengingat tahapan resmi (`ADMIN`). Jika jadwal resmi BKN berubah, perbarui juga `DATES` di `app.js` dan teks di halaman Sumber.

## Dasar data resmi (per 30 November 2026)

- **KepmenPANRB No. 674 Tahun 2026** (20 November 2026) tentang Mekanisme Seleksi Pengadaan PNS dan Nilai Ambang Batas SKD TA 2026: 110 soal / 100 menit (TWK 30, TIU 35, TKP 45); ambang kebutuhan umum TWK 65, TIU 80, TKP 166; nilai maksimal 550.
- **Surat Kepala BKN No. 7758/B-KS.04.01/SD/K/2026** (24 November 2026) tentang Jadwal Seleksi CPNS 2026: pendaftaran 27 Nov – 21 Des 2026, pelaksanaan SKD 2–21 Feb 2027, pengumuman hasil SKD 1–7 Mar 2027.

Sumber resmi untuk dipantau dan dipelajari:
[SSCASN BKN](https://sscasn.bkn.go.id) ·
[BKN](https://www.bkn.go.id) ·
[KemenPANRB](https://menpan.go.id) ·
[JDIH KemenPANRB](https://jdih.menpan.go.id) ·
[Simulasi CAT BKN](https://cat.bkn.go.id/simulasi) ·
[JDIH BPK](https://peraturan.bpk.go.id) ·
[BPIP](https://bpip.go.id) ·
[MPR RI](https://www.mpr.go.id) ·
[EYD V](https://ejaan.kemdikbud.go.id) ·
[KBBI](https://kbbi.kemdikbud.go.id) ·
[ACLC KPK](https://aclc.kpk.go.id) ·
[BNPT](https://www.bnpt.go.id)

Jadwal dan ketentuan dapat berubah. Selalu cek pengumuman resmi di SSCASN.

## Disclaimer

Situs ini adalah alat latihan mandiri dan bukan situs resmi BKN maupun KemenPANRB. Skor TKP merupakan penilaian pembuat soal berdasarkan prinsip umum TKP karena kunci resmi BKN tidak dipublikasikan.
