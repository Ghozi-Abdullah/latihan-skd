/* Jadwal belajar SKD CPNS 2026
 * Rentang: 1 Desember 2026 – 1 Februari 2027 (63 hari), menjelang pelaksanaan SKD
 * 2–21 Februari 2027 sesuai jadwal resmi BKN (Surat Kepala BKN No. 7758/B-KS.04.01/SD/K/2026).
 *
 * Setiap tugas: { id, tag, txt, min (menit), go (aksi), ref (bacaan) }
 * go.t: 'latihan' | 'tryout' | 'salah' | 'stat' | 'url'
 */
(function () {
  'use strict';
  const SRC = {
    bpip: { l: 'BPIP', u: 'https://bpip.go.id' },
    bpk: { l: 'JDIH BPK (teks UUD & UU)', u: 'https://peraturan.bpk.go.id' },
    mpr: { l: 'MPR RI – Empat Pilar', u: 'https://www.mpr.go.id' },
    kpk: { l: 'ACLC KPK', u: 'https://aclc.kpk.go.id' },
    eyd: { l: 'EYD Edisi V', u: 'https://ejaan.kemdikbud.go.id' },
    kbbi: { l: 'KBBI Daring', u: 'https://kbbi.kemdikbud.go.id' },
    sscasn: { l: 'SSCASN BKN', u: 'https://sscasn.bkn.go.id' },
    cat: { l: 'Simulasi CAT BKN', u: 'https://cat.bkn.go.id/simulasi' },
  };

  const TWK = [
    { t: 'Pancasila: sejarah perumusan (BPUPKI, Panitia Sembilan, PPKI)', sub: 'Pancasila', ref: SRC.bpip },
    { t: 'Pancasila: lambang sila, butir pengamalan, ideologi terbuka', sub: 'Pancasila', ref: SRC.bpip },
    { t: 'UUD 1945: Pembukaan, Pasal 1, dan empat kali perubahan', sub: 'UUD 1945', ref: SRC.bpk },
    { t: 'UUD 1945: lembaga negara (MPR, DPR, DPD, Presiden, MA, MK, KY, BPK)', sub: 'UUD 1945', ref: SRC.bpk },
    { t: 'UUD 1945: HAM, warga negara, pendidikan, perekonomian (Pasal 26–34)', sub: 'UUD 1945', ref: SRC.bpk },
    { t: 'NKRI: wilayah, Wawasan Nusantara, otonomi daerah, sejarah RIS–Dekrit', sub: 'NKRI', ref: SRC.mpr },
    { t: 'Bhinneka Tunggal Ika & simbol negara (UU 24/2009)', sub: 'Bhinneka Tunggal Ika', ref: SRC.bpk },
    { t: 'Nasionalisme: pergerakan nasional, Sumpah Pemuda, proklamasi', sub: 'Nasionalisme', ref: SRC.mpr },
    { t: 'Integritas: gratifikasi, konflik kepentingan, nilai BerAKHLAK', sub: 'Integritas', ref: SRC.kpk },
    { t: 'Bela negara: nilai dasar (UU 23/2019) dan jenis ancaman', sub: 'Bela Negara', ref: SRC.bpk },
    { t: 'Bahasa Indonesia: EYD V (kapital, tanda baca, kata depan, angka)', sub: 'Bahasa Indonesia', ref: SRC.eyd },
    { t: 'Bahasa Indonesia: kata baku, kalimat efektif, gagasan utama', sub: 'Bahasa Indonesia', ref: SRC.kbbi },
  ];
  const TIU = [
    { sub: 'Silogisme', how: 'kuasai modus ponens, modus tollens, silogisme hipotetis, dan ingkaran' },
    { sub: 'Deret Angka', how: 'cek selisih, rasio, selisih bertingkat, lalu pola selang-seling' },
    { sub: 'Figural Serial', how: 'amati satu atribut per langkah: arah, isi, jumlah' },
    { sub: 'Berhitung', how: 'hafalkan pecahan–persen (1/8 = 12,5%) dan kuadrat 11–25' },
    { sub: 'Analitis', how: 'gambar diagram urutan/posisi sebelum memilih jawaban' },
    { sub: 'Perbandingan Kuantitatif', how: 'hitung P dan Q terpisah; waspadai nilai yang bisa negatif' },
    { sub: 'Figural Analogi', how: 'temukan perubahan gambar 1→2, terapkan ke gambar 3' },
    { sub: 'Soal Cerita', how: 'kuasai jarak–waktu, kerja bersama, diskon, untung-rugi' },
    { sub: 'Penalaran Induktif', how: 'pilih kesimpulan yang tidak melampaui data' },
    { sub: 'Penalaran Matriks', how: 'cek pola per baris, lalu per kolom' },
  ];
  const TKP = ['Pelayanan Publik', 'Jejaring Kerja', 'Sosial Budaya', 'Adaptasi TIK', 'Profesionalisme', 'Antiradikalisme'];

  const ADMIN = {
    '2026-12-01': [{ txt: 'Buat atau masuk akun SSCASN, lalu baca pengumuman resmi dan pengumuman instansi incaran', go: { t: 'url', u: SRC.sscasn.u } }],
    '2026-12-02': [{ txt: 'Tentukan formasi dan cek syarat dokumen. Punya nilai SKD 2024? Cek apakah bisa dipakai sesuai KepmenPANRB 674/2026', go: { t: 'url', u: SRC.sscasn.u } }],
    '2026-12-05': [{ txt: 'Siapkan dan pindai dokumen persyaratan sesuai pengumuman instansi' }],
    '2026-12-10': [{ txt: 'Target pribadi: submit pendaftaran di SSCASN dan simpan kartu pendaftaran (jangan menunggu hari terakhir)', go: { t: 'url', u: SRC.sscasn.u } }],
    '2026-12-21': [{ txt: 'Hari terakhir pendaftaran — pastikan status sudah submit', go: { t: 'url', u: SRC.sscasn.u } }],
    '2027-01-05': [{ txt: 'Cek pengumuman hasil seleksi administrasi (5–8 Januari 2027)', go: { t: 'url', u: SRC.sscasn.u } }],
    '2027-01-09': [{ txt: 'Jika dinyatakan TMS, ajukan sanggah pada 9–11 Januari 2027 sesuai ketentuan', go: { t: 'url', u: SRC.sscasn.u } }],
    '2027-01-14': [{ txt: 'Cek pengumuman pasca-masa sanggah (14–16 Januari 2027)', go: { t: 'url', u: SRC.sscasn.u } }],
    '2027-01-27': [{ txt: 'Pantau jadwal, lokasi, dan cetak kartu peserta SKD (diumumkan 27 Januari – 1 Februari 2027)', go: { t: 'url', u: SRC.sscasn.u } }],
  };
  const HOLIDAY = { '2026-12-25': 'Hari Raya Natal', '2027-01-01': 'Tahun Baru' };

  const PHASES = [
    { n: 1, name: 'Fondasi', from: '2026-12-01', to: '2026-12-27', goal: 'Pelajari semua materi minimal sekali. Fokus pada pemahaman, belum kecepatan.' },
    { n: 2, name: 'Pendalaman & kecepatan', from: '2026-12-28', to: '2027-01-17', goal: 'Latihan berwaktu, try out mini tiap Rabu, try out penuh tiap Minggu. Kejar materi terlemah.' },
    { n: 3, name: 'Simulasi intensif', from: '2027-01-18', to: '2027-01-30', goal: 'Try out penuh selang sehari dalam kondisi mirip ujian. Hari jeda untuk membahas kesalahan.' },
    { n: 4, name: 'Pemantapan', from: '2027-01-31', to: '2027-02-01', goal: 'Ulasan ringan, cek logistik, istirahat cukup.' },
  ];

  const pad = (n) => String(n).padStart(2, '0');
  const ds = (d) => `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
  const phaseOf = (s) => PHASES.find((p) => s >= p.from && s <= p.to).n;

  const days = [];
  let iTWK = 0, iTIU = 0, iTKP = 0, p3 = 0;
  for (let d = new Date(Date.UTC(2026, 11, 1)); ds(d) <= '2027-02-01'; d.setUTCDate(d.getUTCDate() + 1)) {
    const date = ds(d), dow = d.getUTCDay(), ph = phaseOf(date);
    let tasks = [], label = '';
    const twk = () => TWK[iTWK++ % TWK.length], tiu = () => TIU[iTIU++ % TIU.length], tkp = () => TKP[iTKP++ % TKP.length];

    if (date === '2026-12-01') {
      label = 'Hari pertama';
      tasks = [
        { tag: 'TO', txt: 'Try out diagnostik 110 soal untuk mengukur nilai awal — santai saja, skor rendah itu wajar', min: 100, go: { t: 'tryout', m: 'full' } },
        { tag: 'Review', txt: 'Lihat skor per materi di Statistik dan catat 3 materi terlemah', min: 20, go: { t: 'stat' } },
      ];
    } else if (HOLIDAY[date]) {
      label = HOLIDAY[date];
      tasks = [
        { tag: 'TIU', txt: 'Porsi ringan: 10 soal deret angka', min: 15, go: { t: 'latihan', s: 'TIU', sub: 'Deret Angka', n: 10 } },
        { tag: 'Review', txt: 'Ulangi soal yang pernah salah', min: 20, go: { t: 'salah' } },
      ];
    } else if (ph === 1) {
      if (dow === 0) {
        label = 'Try out mingguan';
        tasks = [
          { tag: 'TO', txt: 'Try out penuh 110 soal / 100 menit', min: 100, go: { t: 'tryout', m: 'full' } },
          { tag: 'Review', txt: 'Bandingkan skor dengan passing grade (TWK 65 · TIU 80 · TKP 166)', min: 15, go: { t: 'stat' } },
          { tag: 'Review', txt: 'Ulangi semua soal yang salah di try out', min: 30, go: { t: 'salah' } },
        ];
      } else {
        const a = twk(), b = tiu(), c = tkp();
        tasks = [
          { tag: 'TWK', txt: `Pelajari ${a.t}, lalu kerjakan 10 soal`, min: 45, go: { t: 'latihan', s: 'TWK', sub: a.sub, n: 10 }, ref: a.ref },
          { tag: 'TIU', txt: `${b.sub}: ${b.how}. Kerjakan 15 soal`, min: 50, go: { t: 'latihan', s: 'TIU', sub: b.sub, n: 15 } },
          { tag: 'TKP', txt: `TKP ${c}: 10 soal, pahami kenapa jawaban terbaik bernilai 5`, min: 25, go: { t: 'latihan', s: 'TKP', sub: c, n: 10 } },
          { tag: 'Review', txt: 'Ulangi soal yang salah hari ini dan tulis 3 poin pelajaran', min: 20, go: { t: 'salah' } },
        ];
      }
    } else if (ph === 2) {
      if (dow === 0) {
        label = 'Try out mingguan';
        tasks = [
          { tag: 'TO', txt: 'Try out penuh 110 soal / 100 menit — kerjakan TWK & TKP dulu, TIU terakhir', min: 100, go: { t: 'tryout', m: 'full' } },
          { tag: 'Review', txt: 'Evaluasi: subtes mana yang belum lolos passing grade?', min: 15, go: { t: 'stat' } },
          { tag: 'Review', txt: 'Ulangi semua soal yang salah di try out', min: 30, go: { t: 'salah' } },
        ];
      } else if (dow === 3) {
        label = 'Try out mini';
        tasks = [
          { tag: 'TO', txt: 'Try out mini 55 soal / 50 menit', min: 50, go: { t: 'tryout', m: 'mini' } },
          { tag: 'Review', txt: 'Latih 1 materi dengan akurasi terendah (lihat Statistik)', min: 30, go: { t: 'stat' } },
          { tag: 'Review', txt: 'Ulangi soal yang salah', min: 20, go: { t: 'salah' } },
        ];
      } else {
        const a = twk(), b = tiu(), c = tkp();
        tasks = [
          { tag: 'TIU', txt: `Latihan berwaktu ${b.sub}: 20 soal dalam 20 menit`, min: 30, go: { t: 'latihan', s: 'TIU', sub: b.sub, n: 20 } },
          { tag: 'TWK', txt: `Ulas ulang ${a.t} + 10 soal`, min: 35, go: { t: 'latihan', s: 'TWK', sub: a.sub, n: 10 }, ref: a.ref },
          { tag: 'TKP', txt: `TKP ${c}: 10 soal, target rata-rata skor ≥ 4`, min: 20, go: { t: 'latihan', s: 'TKP', sub: c, n: 10 } },
          { tag: 'Review', txt: 'Ulangi soal yang salah', min: 20, go: { t: 'salah' } },
        ];
      }
    } else if (ph === 3) {
      if (p3++ % 2 === 0) {
        label = 'Simulasi';
        tasks = [
          { tag: 'TO', txt: 'Try out penuh pada jam yang sama dengan rencana sesi SKD-mu, tanpa jeda', min: 100, go: { t: 'tryout', m: 'full' } },
          { tag: 'Review', txt: 'Bahas semua soal salah & ragu; catat pola kesalahan', min: 40, go: { t: 'salah' } },
        ];
      } else {
        const b = tiu(), a = twk();
        tasks = [
          { tag: 'TIU', txt: `Latihan kecepatan ${b.sub}: 20 soal dalam 18 menit`, min: 25, go: { t: 'latihan', s: 'TIU', sub: b.sub, n: 20 } },
          { tag: 'TWK', txt: `Ulas cepat: ${a.t}`, min: 25, go: { t: 'latihan', s: 'TWK', sub: a.sub, n: 10 }, ref: a.ref },
          { tag: 'TKP', txt: '15 soal TKP campuran', min: 20, go: { t: 'latihan', s: 'TKP', sub: '', n: 15 } },
          { tag: 'Review', txt: 'Ulangi bank soal salah', min: 20, go: { t: 'salah' } },
        ];
        if (date === '2027-01-19' || date === '2027-01-25') tasks.push({ tag: 'TO', txt: 'Coba Simulasi CAT BKN resmi untuk membiasakan diri dengan tampilan ujian', min: 30, go: { t: 'url', u: SRC.cat.u } });
      }
    } else {
      if (date === '2027-01-31') {
        label = 'H-2';
        tasks = [
          { tag: 'Review', txt: 'Ulasan ringan maksimal 2 jam: catatan TWK, rumus TIU, pembahasan TKP skor 5', min: 120, go: { t: 'salah' } },
          { tag: 'Admin', txt: 'Cek rute dan lokasi tes; siapkan KTP-el dan kartu peserta SKD' },
        ];
      } else {
        label = 'H-1';
        tasks = [
          { tag: 'Admin', txt: 'Istirahat. Siapkan KTP-el, kartu peserta, dan pakaian sesuai ketentuan panitia' },
          { tag: 'Admin', txt: 'Tidur cukup. Jika sesi SKD-mu setelah 2 Februari, lanjutkan pola Fase 3 sampai H-2' },
        ];
      }
    }
    if (ADMIN[date]) tasks = ADMIN[date].map((t) => ({ tag: 'Admin', ...t })).concat(tasks);
    tasks.forEach((t, i) => (t.id = `${date}-${i}`));
    days.push({ date, dow, phase: ph, label, tasks });
  }

  window.JADWAL = {
    start: '2026-12-01', end: '2027-02-01',
    skd: { start: '2027-02-02', end: '2027-02-21' },
    phases: PHASES, days, src: SRC,
  };
})();
