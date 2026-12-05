# Latihan SKD CPNS 2026

Website statis untuk persiapan Seleksi Kompetensi Dasar (SKD) CPNS 2026: latihan soal per materi, try out ala CAT BKN dengan timer, pembahasan setiap jawaban, dan jadwal belajar harian dengan to-do list.

Semua berjalan di browser (HTML + CSS + JavaScript murni). Tidak perlu server, database, atau proses build, jadi bisa langsung di-hosting di **GitHub Pages**.

## Fitur

| Halaman | Isi |
|---|---|
| **Beranda** | Hitung mundur ke SKD, to-do hari ini (bisa dicentang), peta 110 soal, passing grade, tanggal penting |
| **Latihan** | Pilih subtes (TWK/TIU/TKP), materi, dan jumlah soal. Jawaban langsung dibahas. Ada mode "ulangi soal yang salah" |
| **Arena** | Enam permainan belajar: Benar atau Bohong (fakta TWK dengan "kebohongan" yang nyaris sama), Kartu Kembar (memori pasangan fakta), Seberapa Yakin? (jawab lalu pasang tingkat keyakinan), Arena Eliminasi (lawan 5 rival, skor terendah tersingkir tiap babak), Tangga TKP (urutkan pilihan dari skor 5 ke 1), Kilat 60 (hitung cepat). Ada XP, level, lencana, dan jembatan keledai untuk setiap fakta |
| **Try Out** | Simulasi CAT: 110 soal / 100 menit (atau mini 55 soal / 50 menit), panel nomor soal, tanda ragu-ragu, kumpul otomatis saat waktu habis, skor sesuai ketentuan BKN, pembahasan dengan filter salah/ragu/kosong |
| **Jadwal** | Rencana 63 hari (1 Des 2026 – 1 Feb 2027) dalam 4 fase, 229 tugas harian dengan tombol langsung ke latihan yang sesuai, plus pengingat tahapan resmi (pendaftaran, sanggah, kartu ujian) |
| **Statistik** | Grafik skor try out, akurasi per materi (terlemah di atas), riwayat, ekspor/impor progres |
| **Sumber** | Kisi-kisi resmi, jadwal resmi seleksi, tautan sumber belajar dari instansi pemerintah, dan kanal video pembahasan pihak ketiga |

**Bank soal**
- TWK: 93 soal (Pancasila, UUD 1945, NKRI, Bhinneka Tunggal Ika, nasionalisme, integritas, bela negara, bahasa Indonesia). Termasuk soal kasus bergaya SKD 2024–2026: penerapan pasal dan kewenangan lembaga negara, sejarah dan relevansinya kini, netralitas ASN, kedaulatan digital, serta literasi bacaan.
- TIU verbal: 39 soal bank (silogisme, penalaran induktif, analitis), ditambah generator silogisme dan analitis.
- TIU **dibuat otomatis** setiap kali, lengkap dengan pembahasan:
  - Verbal: silogisme kategoris (2–3 premis) dan proposisional, ingkaran, kontraposisi; analitis urutan duduk, jadwal, antrean, dan meja bundar.
  - Numerik: berhitung, deret angka (termasuk deret huruf, prima, +a/−b, dua suku kosong), perbandingan kuantitatif 5 pilihan (termasuk tiga data, soal bersyarat, dan jebakan domain), soal cerita.
  - Figural: serial (termasuk pencerminan dan titik yang bergerak di keliling persegi), analogi, penalaran matriks 3×3 dan 2×2.
- TKP: 73 soal (pelayanan publik, jejaring kerja, sosial budaya, adaptasi TIK, profesionalisme, antiradikalisme) dengan skor 1–5 per pilihan.

**Animasi pembahasan.** Setelah menjawab di Latihan (dan di ulasan try out yang sudah selesai), tombol "Lihat animasi pembahasan" memutar ilustrasi langkah demi langkah: gambar yang berputar atau dicerminkan, titik yang berpindah, selisih deret yang muncul satu per satu, diagram himpunan untuk silogisme, rantai jika–maka, tabel kebenaran, susunan kursi dan meja bundar, mobil yang berpapasan, serta tangga skor TKP. Animasi tidak pernah muncul saat try out sedang berjalan.

**Kartu fakta TWK** (`fakta-twk.js`): 73 fakta dalam 5 kelompok (pasal UUD, perumusan dasar negara, sejarah pergerakan, bela negara & ASN, kata baku). Tiap fakta punya pernyataan benar, versi "bohong" yang nyaris sama, dan cara mengingatnya. Fakta yang pernah salah dimunculkan lebih sering.

**Kunci jawaban diperiksa mesin.** Silogisme diuji dengan diagram Venn dan tabel kebenaran. Soal analitis diuji dengan mencoba semua susunan yang mungkin. Perbandingan kuantitatif memastikan pilihan relasi khusus pasti salah, kecuali bila memang menjadi kunci. Soal yang kuncinya tidak tunggal dibuang dan dibuat ulang.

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
│       └── app.js          # logika aplikasi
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

> Progres pengguna (centang jadwal, riwayat try out, statistik) disimpan di `localStorage` browser masing-masing. Pengguna bisa memindahkannya antarperangkat lewat **Statistik → Ekspor/Impor**.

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
