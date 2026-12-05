/* =====================================================================
   Generator TIU verbal: Silogisme dan Analitis.
   Setiap butir diperiksa mesin sebelum ditampilkan:
   - Silogisme kategoris → diagram Venn (semua daerah himpunan).
   - Silogisme proposisional → tabel kebenaran.
   - Analitis → enumerasi semua susunan yang memenuhi syarat.
   Kunci hanya diterima bila tunggal; kalau tidak, soal dibuat ulang.
   ===================================================================== */
(function () {
  const { R, pick, shuffle, Q } = window.GEN.util;
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

  /* ---------------- Mesin logika kategoris ---------------- */
  // Pernyataan { t: 'all' | 'no' | 'some' | 'somenot', x, y } — x, y = indeks himpunan.
  const S = (t, x, y) => ({ t, x, y });
  const UNIV = { all: 1, no: 1 };
  const NEG = { all: 'somenot', somenot: 'all', no: 'some', some: 'no' };
  const has = (r, i) => (r >> i) & 1;
  const violates = (r, s) => (s.t === 'all' ? has(r, s.x) && !has(r, s.y) : has(r, s.x) && has(r, s.y));
  const witness = (r, s) => (s.t === 'some' ? has(r, s.x) && has(r, s.y) : has(r, s.x) && !has(r, s.y));
  // imp = true: anggap setiap himpunan tidak kosong (asumsi yang lazim di soal).
  function entails(n, prem, c, imp) {
    let M = [];
    for (let r = 1; r < 1 << n; r++) if (prem.every((s) => !UNIV[s.t] || !violates(r, s))) M.push(r);
    const neg = { ...c, t: NEG[c.t] };
    if (UNIV[neg.t]) M = M.filter((r) => !violates(r, neg));
    const exOK = prem.every((s) => UNIV[s.t] || M.some((r) => witness(r, s)));
    const impOK = !imp || [...Array(n).keys()].every((i) => M.some((r) => has(r, i)));
    if (!UNIV[neg.t]) return !(exOK && impOK && M.some((r) => witness(r, neg)));
    return !(exOK && impOK);
  }
  const kal = (s, T) => {
    if (s.t === 'all') return `Semua ${T[s.x]} adalah ${T[s.y]}.`;
    if (s.t === 'no') return `Tidak ada ${T[s.x]} yang merupakan ${T[s.y]}.`;
    if (s.t === 'some') return `Sebagian ${T[s.x]} adalah ${T[s.y]}.`;
    return `Sebagian ${T[s.x]} bukan ${T[s.y]}.`;
  };
  const sym = (s) => (s.t === 'no' || s.t === 'some') && Math.random() < 0.4 ? S(s.t, s.y, s.x) : s;
  const TERM = ['peserta pelatihan', 'anggota koperasi', 'pemegang kartu akses', 'relawan donor darah', 'pelari maraton', 'penggemar catur', 'pengguna sepeda', 'anggota paduan suara', 'penerima beasiswa', 'pengurus RT', 'pembaca majalah sains', 'pemilik SIM A', 'anggota tim futsal', 'pegawai bagian arsip', 'penulis buku', 'penghobi fotografi', 'pemain biola', 'peserta lomba pidato', 'pendaki gunung', 'pengguna kereta komuter'];
  const ND_TXT = 'Tidak dapat ditarik kesimpulan yang pasti.';

  // ends = dua himpunan yang dihubungkan kesimpulan; ans = null berarti tidak ada kesimpulan pasti.
  const KAT = [
    { n: 3, prem: [S('all', 0, 1), S('all', 1, 2)], ans: S('all', 0, 2), ends: [0, 2], trap: [S('all', 2, 0)],
      why: (T) => `Rantai "semua": ${T[0]} ⊂ ${T[1]} ⊂ ${T[2]}. Jadi setiap ${T[0]} pasti termasuk ${T[2]}.`,
      jeb: 'konvers — membalik arah "semua"' },
    { n: 3, prem: [S('all', 0, 1), S('some', 2, 0)], ans: S('some', 2, 1), ends: [2, 1], trap: [S('all', 2, 1)],
      why: (T) => `Ada ${T[2]} yang termasuk ${T[0]}, dan semua ${T[0]} adalah ${T[1]}. Maka ${T[2]} yang tadi itu pasti juga ${T[1]}.\nTetapi hanya "sebagian", karena ${T[2]} lainnya tidak dijelaskan.`,
      jeb: 'generalisasi — mengubah "sebagian" menjadi "semua"' },
    { n: 3, prem: [S('no', 0, 1), S('all', 2, 0)], ans: S('no', 2, 1), ends: [2, 1], trap: [S('some', 2, 1)],
      why: (T) => `Semua ${T[2]} berada di dalam ${T[0]}, sedangkan ${T[0]} sama sekali terpisah dari ${T[1]}. Akibatnya tidak ada ${T[2]} yang merupakan ${T[1]}.`,
      jeb: 'polaritas terbalik — mengubah "tidak ada" menjadi "sebagian"' },
    { n: 3, prem: [S('no', 0, 1), S('some', 2, 1)], ans: S('somenot', 2, 0), ends: [2, 0], trap: [S('no', 2, 0)],
      why: (T) => `Sebagian ${T[2]} adalah ${T[1]}, dan tidak ada ${T[1]} yang merupakan ${T[0]} (karena tidak ada ${T[0]} yang merupakan ${T[1]}). Jadi ${T[2]} yang termasuk ${T[1]} itu pasti bukan ${T[0]}: sebagian ${T[2]} bukan ${T[0]}.\nKita tidak tahu apa-apa tentang ${T[2]} lainnya, jadi "tidak ada ${T[2]} yang merupakan ${T[0]}" terlalu jauh.`,
      jeb: 'generalisasi — "sebagian bukan" dijadikan "tidak ada"' },
    { n: 3, prem: [S('all', 0, 1), S('no', 2, 1)], ans: S('no', 0, 2), ends: [0, 2], trap: [S('some', 0, 2)],
      why: (T) => `Semua ${T[0]} ada di dalam ${T[1]}, sedangkan ${T[2]} sepenuhnya di luar ${T[1]}. Jadi ${T[0]} dan ${T[2]} tidak mungkin beririsan.`,
      jeb: 'polaritas terbalik' },
    { n: 3, prem: [S('somenot', 0, 2), S('all', 0, 1)], ans: S('somenot', 1, 2), ends: [1, 2], trap: [S('no', 1, 2)],
      why: (T) => `Ada ${T[0]} yang bukan ${T[2]}. Karena semua ${T[0]} adalah ${T[1]}, ${T[0]} tersebut juga ${T[1]} yang bukan ${T[2]}. Jadi sebagian ${T[1]} bukan ${T[2]}.`,
      jeb: 'generalisasi — "sebagian bukan" dijadikan "tidak ada"' },
    { n: 4, prem: [S('all', 0, 1), S('all', 1, 2), S('no', 2, 3)], ans: S('no', 0, 3), ends: [0, 3], trap: [S('some', 0, 3)],
      why: (T) => `Rantai: ${T[0]} ⊂ ${T[1]} ⊂ ${T[2]}, dan ${T[2]} terpisah dari ${T[3]}. Maka ${T[0]} juga terpisah dari ${T[3]}.`,
      jeb: 'polaritas terbalik' },
    { n: 4, prem: [S('some', 3, 0), S('all', 0, 1), S('all', 1, 2)], ans: S('some', 3, 2), ends: [3, 2], trap: [S('all', 3, 2)],
      why: (T) => `Ada ${T[3]} yang termasuk ${T[0]}; ${T[0]} ⊂ ${T[1]} ⊂ ${T[2]}. Jadi ${T[3]} tersebut pasti ${T[2]}, tetapi hanya sebagian ${T[3]} yang dijamin.`,
      jeb: 'generalisasi — "sebagian" dijadikan "semua"' },
    { n: 4, prem: [S('all', 0, 1), S('all', 1, 2), S('all', 2, 3)], ans: S('all', 0, 3), ends: [0, 3], trap: [S('all', 3, 0)],
      why: (T) => `Rantai tiga premis: ${T[0]} ⊂ ${T[1]} ⊂ ${T[2]} ⊂ ${T[3]}. Jadi semua ${T[0]} adalah ${T[3]}.`,
      jeb: 'konvers — membalik arah "semua"' },
    { n: 3, prem: [S('all', 0, 1), S('all', 2, 1)], ans: null, ends: [0, 2], trap: [S('some', 0, 2), S('all', 0, 2)],
      why: (T) => `${T[0]} dan ${T[2]} sama-sama berada di dalam ${T[1]}, tetapi bisa saja keduanya terpisah, beririsan, atau sama. Premis tidak memaksa satu hubungan pun di antara ${T[0]} dan ${T[2]}.`,
      jeb: 'term tengah tidak tersebar — mengira dua himpunan di dalam himpunan yang sama pasti beririsan' },
    { n: 3, prem: [S('some', 0, 1), S('some', 1, 2)], ans: null, ends: [0, 2], trap: [S('some', 0, 2)],
      why: (T) => `"Sebagian ${T[1]}" pada kedua premis belum tentu orang yang sama. Jadi tidak ada hubungan pasti antara ${T[0]} dan ${T[2]}.`,
      jeb: 'menganggap dua "sebagian" merujuk ke kelompok yang sama' },
    { n: 3, prem: [S('no', 0, 1), S('no', 1, 2)], ans: null, ends: [0, 2], trap: [S('no', 0, 2)],
      why: (T) => `${T[0]} dan ${T[2]} sama-sama terpisah dari ${T[1]}, tetapi hubungan keduanya tidak diketahui; bisa beririsan, bisa juga tidak.`,
      jeb: 'menyimpulkan dari dua premis negatif' },
    { n: 3, prem: [S('all', 0, 1), S('some', 1, 2)], ans: null, ends: [0, 2], trap: [S('some', 0, 2)],
      why: (T) => `Sebagian ${T[1]} adalah ${T[2]}, tetapi belum tentu bagian itu termasuk ${T[0]}. Jadi hubungan ${T[0]} dan ${T[2]} tidak dapat dipastikan.`,
      jeb: 'term tengah tidak tersebar' },
  ];
  function silKategoris() {
    for (let tries = 0; tries < 30; tries++) {
      const tp = pick(KAT), T = shuffle(TERM).slice(0, tp.n), [e0, e1] = tp.ends;
      const cands = [S('all', e0, e1), S('all', e1, e0), S('no', e0, e1), S('some', e0, e1), S('somenot', e0, e1), S('somenot', e1, e0)];
      // kunci harus sah tanpa asumsi tambahan; pengecoh harus tidak sah meski dengan asumsi himpunan tidak kosong
      if (tp.ans && !entails(tp.n, tp.prem, tp.ans, false)) throw new Error('template silogisme keliru');
      if (!tp.ans && cands.some((c) => entails(tp.n, tp.prem, c, true))) throw new Error('template ND keliru');
      const bad = (c) => !entails(tp.n, tp.prem, c, true);
      const traps = tp.trap.filter(bad), others = shuffle(cands.filter((c) => bad(c) && !traps.some((t) => t.t === c.t && t.x === c.x && t.y === c.y)));
      const need = tp.ans ? 3 : 4, ds = traps.concat(others).slice(0, need);
      if (ds.length < need) continue;
      const ansTxt = tp.ans ? kal(sym(tp.ans), T) : ND_TXT;
      const opts = [ansTxt, ...ds.map((d) => kal(d, T))];
      if (tp.ans) opts.push(ND_TXT);
      if (new Set(opts).size !== 5) continue;
      const prem = shuffle(tp.prem.map(sym)).map((s) => kal(s, T)).join('\n');
      const trapTxt = traps.length ? `\nJebakan: "${kal(traps[0], T).replace(/\.$/, '')}" — ${tp.jeb}.` : '';
      const p = tp.why(T) + trapTxt + `\nIngat: pilih yang PASTI benar dari premis saja, jangan tambahkan pengetahuan atau asumsi di luar soal.`;
      return Q('Silogisme', `${prem}\nKesimpulan yang pasti benar adalah…`, opts, p, { anim: { k: 'venn', tpl: KAT.indexOf(tp), T, prem: tp.prem.map((x) => kal(x, T)), ans: ansTxt } });
    }
    return silProposisi();
  }

  /* ---------------- Mesin logika proposisional ---------------- */
  // Klausa: [positif, negatif]
  const RANTAI = [
    [['rapat koordinasi dimulai tepat waktu', 'rapat koordinasi tidak dimulai tepat waktu'], ['laporan selesai hari ini', 'laporan tidak selesai hari ini'], ['anggaran dapat dicairkan', 'anggaran tidak dapat dicairkan'], ['kegiatan berjalan sesuai jadwal', 'kegiatan tidak berjalan sesuai jadwal']],
    [['hujan turun deras', 'hujan tidak turun deras'], ['jalan di depan kantor tergenang', 'jalan di depan kantor tidak tergenang'], ['banyak pegawai datang terlambat', 'tidak banyak pegawai datang terlambat'], ['apel pagi ditunda', 'apel pagi tidak ditunda']],
    [['server kantor mati', 'server kantor tidak mati'], ['layanan daring terhenti', 'layanan daring tidak terhenti'], ['antrean di loket bertambah', 'antrean di loket tidak bertambah'], ['waktu tunggu warga meningkat', 'waktu tunggu warga tidak meningkat']],
    [['data penduduk diperbarui', 'data penduduk tidak diperbarui'], ['dasbor menampilkan angka terbaru', 'dasbor tidak menampilkan angka terbaru'], ['laporan bulanan akurat', 'laporan bulanan tidak akurat'], ['pimpinan dapat memutuskan dengan cepat', 'pimpinan tidak dapat memutuskan dengan cepat']],
    [['harga cabai naik', 'harga cabai tidak naik'], ['biaya produksi warung meningkat', 'biaya produksi warung tidak meningkat'], ['harga makanan di warung naik', 'harga makanan di warung tidak naik'], ['pembeli berkurang', 'pembeli tidak berkurang']],
    [['Dimas rutin berlatih soal', 'Dimas tidak rutin berlatih soal'], ['nilai try out Dimas naik', 'nilai try out Dimas tidak naik'], ['Dimas makin percaya diri', 'Dimas tidak makin percaya diri'], ['Dimas tenang saat ujian', 'Dimas tidak tenang saat ujian']],
    [['Sinta lulus SKD', 'Sinta tidak lulus SKD'], ['Sinta mengikuti SKB', 'Sinta tidak mengikuti SKB'], ['Sinta dapat diangkat menjadi CPNS', 'Sinta tidak dapat diangkat menjadi CPNS'], ['Sinta mengikuti orientasi', 'Sinta tidak mengikuti orientasi']],
  ];
  const ATAU = [
    [['rapat diadakan di aula', 'rapat tidak diadakan di aula'], ['rapat diadakan secara daring', 'rapat tidak diadakan secara daring']],
    [['Dina berangkat dengan kereta', 'Dina tidak berangkat dengan kereta'], ['Dina berangkat dengan bus', 'Dina tidak berangkat dengan bus']],
    [['pelatihan dilaksanakan bulan Juli', 'pelatihan tidak dilaksanakan bulan Juli'], ['pelatihan dilaksanakan bulan Agustus', 'pelatihan tidak dilaksanakan bulan Agustus']],
    [['Pak Rudi bertugas di loket A', 'Pak Rudi tidak bertugas di loket A'], ['Pak Rudi bertugas di loket B', 'Pak Rudi tidak bertugas di loket B']],
  ];
  // variabel dinomori 0..k-1; ekspresi = fungsi(v) → boolean
  const V = (i) => (v) => v[i], N = (f) => (v) => !f(v), AND = (a, b) => (v) => a(v) && b(v), OR = (a, b) => (v) => a(v) || b(v), IMP = (a, b) => (v) => !a(v) || b(v);
  function allAssign(k) { const out = []; for (let m = 0; m < 1 << k; m++) out.push([...Array(k).keys()].map((i) => !!((m >> i) & 1))); return out; }
  const valid = (k, prem, f) => allAssign(k).every((v) => !prem.every((p) => p(v)) || f(v));
  const equiv = (k, f, g) => allAssign(k).every((v) => f(v) === g(v));
  function propQ(k, prem, premTxt, opts, p, stem) {
    // opts: [{t, f}] — opts[0] kunci (f = null berarti "tidak dapat dipastikan")
    const nd = opts[0].f === null;
    if (nd) { if (opts.slice(1).some((o) => o.f && valid(k, prem, o.f))) return null; }
    else { if (!valid(k, prem, opts[0].f)) return null; if (opts.slice(1).some((o) => o.f && valid(k, prem, o.f))) return null; }
    if (new Set(opts.map((o) => o.t)).size !== 5) return null;
    return Q('Silogisme', `${premTxt}\n${stem || 'Kesimpulan yang pasti benar adalah…'}`, opts.map((o) => cap(o.t)), p);
  }
  function silProposisi() {
    for (let tries = 0; tries < 20; tries++) {
      const type = pick(['ponens3', 'tollens3', 'atau', 'konsekuen', 'anteseden', 'campur', 'ingkaranJika', 'ingkaranSemua', 'kontrapos']);
      const C = pick(RANTAI), [p, q, r] = C, P = V(0), Qv = V(1), Rv = V(2);
      const jika = (a, b) => `Jika ${a}, maka ${b}.`;
      let out = null, an = null;
      if (type === 'ponens3') {
        an = { k: 'chain', mode: 'ponens', nodes: [p, q, r] };
        out = propQ(3, [IMP(P, Qv), IMP(Qv, Rv), P], cap(jika(p[0], q[0])) + '\n' + cap(jika(q[0], r[0])) + '\n' + cap(p[0]) + '.',
          [{ t: `${r[0]}.`, f: Rv }, { t: `${r[1]}.`, f: N(Rv) }, { t: `${q[0]}, tetapi ${r[1]}.`, f: AND(Qv, N(Rv)) }, { t: `jika ${r[0]}, maka ${p[0]}.`, f: IMP(Rv, P) }, { t: 'tidak dapat dipastikan.', f: null }].slice(0, 4).concat([{ t: `${p[1]}.`, f: N(P) }]),
          `Rantai jika–maka: ${p[0]} → ${q[0]} → ${r[0]} (silogisme hipotetis).\nKarena ${p[0]} terjadi, maka ${q[0]}, lalu ${r[0]} (modus ponens).\nJebakan: "jika ${r[0]}, maka ${p[0]}" adalah konvers — arah jika–maka tidak boleh dibalik.`);
      } else if (type === 'tollens3') {
        an = { k: 'chain', mode: 'tollens', nodes: [p, q, r] };
        out = propQ(3, [IMP(P, Qv), IMP(Qv, Rv), N(Rv)], cap(jika(p[0], q[0])) + '\n' + cap(jika(q[0], r[0])) + '\n' + cap(r[1]) + '.',
          [{ t: `${p[1]}.`, f: N(P) }, { t: `${p[0]}.`, f: P }, { t: `${q[0]}.`, f: Qv }, { t: `${p[0]}, tetapi ${q[1]}.`, f: AND(P, N(Qv)) }, { t: `jika ${q[0]}, maka ${p[0]}.`, f: IMP(Qv, P) }],
          `Rantai: ${p[0]} → ${q[0]} → ${r[0]}, sehingga jika ${p[0]} maka ${r[0]}.\nDiketahui ${r[1]}. Dengan modus tollens (jika p maka r; bukan r; jadi bukan p): ${p[1]}.\nJebakan: "jika ${q[0]}, maka ${p[0]}" adalah konvers dan tidak dijamin premis.`);
      } else if (type === 'atau') {
        const [a, b] = pick(ATAU), A = V(0), B = V(1);
        an = { k: 'chain', mode: 'atau', nodes: [a, b] };
        out = propQ(3, [OR(A, B), N(A)], `${cap(a[0])} atau ${b[0]}.\n${cap(a[1])}.`,
          [{ t: `${b[0]}.`, f: B }, { t: `${b[1]}.`, f: N(B) }, { t: `${a[0]}.`, f: A }, { t: `${a[0]} dan ${b[0]}.`, f: AND(A, B) }, { t: `tidak dapat dipastikan.`, f: null }].slice(0, 4).concat([{ t: `${a[1]} dan ${b[1]}.`, f: AND(N(A), N(B)) }]),
          `Silogisme disjungtif: "p atau q" dan "bukan p", maka pasti q.\nKarena ${a[1]}, satu-satunya kemungkinan adalah ${b[0]}.\nJebakan: menjawab "tidak dapat dipastikan" — padahal pilihan "atau" sudah tinggal satu.`);
      } else if (type === 'konsekuen') {
        an = { k: 'chain', mode: 'konsekuen', nodes: [p, q] };
        out = propQ(3, [IMP(P, Qv), Qv], cap(jika(p[0], q[0])) + '\n' + cap(q[0]) + '.',
          [{ t: `tidak dapat dipastikan apakah ${p[0]}.`, f: null }, { t: `${p[0]}.`, f: P }, { t: `${p[1]}.`, f: N(P) }, { t: `${q[1]}.`, f: N(Qv) }, { t: `jika ${q[0]}, maka ${p[0]}.`, f: IMP(Qv, P) }],
          `Premis: jika ${p[0]}, maka ${q[0]}. Diketahui ${q[0]}.\nMenyimpulkan "${p[0]}" adalah kesalahan "membenarkan konsekuen": ${q[0]} bisa saja terjadi karena sebab lain.\nJadi status "${p[0]}" tidak dapat dipastikan.`);
      } else if (type === 'anteseden') {
        an = { k: 'chain', mode: 'anteseden', nodes: [p, q] };
        out = propQ(3, [IMP(P, Qv), N(P)], cap(jika(p[0], q[0])) + '\n' + cap(p[1]) + '.',
          [{ t: `tidak dapat dipastikan apakah ${q[0]}.`, f: null }, { t: `${q[1]}.`, f: N(Qv) }, { t: `${q[0]}.`, f: Qv }, { t: `${p[0]}.`, f: P }, { t: `jika ${q[1]}, maka ${p[0]}.`, f: IMP(N(Qv), P) }],
          `Premis: jika ${p[0]}, maka ${q[0]}. Diketahui ${p[1]}.\nMenyimpulkan "${q[1]}" adalah kesalahan "menyangkal anteseden": premis tidak mengatakan apa pun tentang keadaan ketika ${p[1]}.\nJadi status "${q[0]}" tidak dapat dipastikan.`);
      } else if (type === 'campur') {
        const K = pick([
          { s1: 'Semua pegawai yang lulus pelatihan teknis mendapat sertifikat kompetensi.', s2: 'Setiap pegawai yang mendapat sertifikat kompetensi boleh mengajukan rotasi jabatan.', p: ['{N} lulus pelatihan teknis', '{N} tidak lulus pelatihan teknis'], q: ['{N} mendapat sertifikat kompetensi', '{N} tidak mendapat sertifikat kompetensi'], r: ['{N} boleh mengajukan rotasi jabatan', '{N} tidak boleh mengajukan rotasi jabatan'], x: '{N} tidak pernah mengikuti pelatihan apa pun' },
          { s1: 'Semua pegawai yang menyerahkan laporan tepat waktu mendapat nilai kinerja baik.', s2: 'Setiap pegawai yang mendapat nilai kinerja baik berhak atas tunjangan kinerja penuh.', p: ['{N} menyerahkan laporan tepat waktu', '{N} tidak menyerahkan laporan tepat waktu'], q: ['{N} mendapat nilai kinerja baik', '{N} tidak mendapat nilai kinerja baik'], r: ['{N} berhak atas tunjangan kinerja penuh', '{N} tidak berhak atas tunjangan kinerja penuh'], x: '{N} tidak pernah membuat laporan' },
          { s1: 'Semua peserta yang hadir di setiap sesi mendapat sertifikat pelatihan.', s2: 'Setiap pemegang sertifikat pelatihan dapat mendaftar program lanjutan.', p: ['{N} hadir di setiap sesi', '{N} tidak hadir di setiap sesi'], q: ['{N} mendapat sertifikat pelatihan', '{N} tidak mendapat sertifikat pelatihan'], r: ['{N} dapat mendaftar program lanjutan', '{N} tidak dapat mendaftar program lanjutan'], x: '{N} tidak pernah hadir sama sekali' },
        ]);
        const nm = pick(['Budi', 'Rina', 'Yoga', 'Laras', 'Hendra', 'Tika']), f = (s) => s.replace('{N}', nm), X = V(3);
        an = { k: 'chain', mode: 'tollens', nodes: [K.p.map(f), K.q.map(f), K.r.map(f)] };
        out = propQ(4, [IMP(P, Qv), IMP(Qv, Rv), N(Rv)], `${K.s1}\n${K.s2}\n${cap(f(K.r[1]))}.`,
          [{ t: `${f(K.p[1])}.`, f: N(P) }, { t: `${f(K.x)}.`, f: X }, { t: `${f(K.q[0])}.`, f: Qv }, { t: `${f(K.p[0])}.`, f: P }, { t: `tidak dapat dipastikan.`, f: null }].slice(0, 4).concat([{ t: `${f(K.q[0])}, tetapi ${f(K.p[1]).replace(nm + ' ', '')}.`, f: AND(Qv, N(P)) }]),
          `Rantai: ${f(K.p[0])} → ${f(K.q[0])} → ${f(K.r[0])}.\nKarena ${f(K.r[1])}, dengan modus tollens ${f(K.q[1])}, dan akhirnya ${f(K.p[1])}.\nJebakan: "${f(K.x)}" terdengar mirip, tetapi menambah informasi yang tidak ada di premis. Premis hanya menjamin syaratnya tidak terpenuhi, bukan alasan di baliknya.`);
      } else if (type === 'ingkaranJika') {
        an = { k: 'tabel', mode: 'ingkaran', p, q };
        out = propQ(2, [], `Pernyataan: "Jika ${p[0]}, maka ${q[0]}."`,
          [{ t: `${p[0]}, tetapi ${q[1]}.`, f: null }, { t: `jika ${p[0]}, maka ${q[1]}.`, f: null }, { t: `jika ${p[1]}, maka ${q[1]}.`, f: null }, { t: `${p[1]} dan ${q[0]}.`, f: null }, { t: `jika ${q[0]}, maka ${p[0]}.`, f: null }],
          `Ingkaran "jika p maka q" adalah "p dan bukan q", karena implikasi hanya salah ketika p terjadi tetapi q tidak.\nJadi ingkarannya: ${p[0]}, tetapi ${q[1]}.\nJebakan: "jika p maka bukan q" masih berbentuk jika–maka, bukan ingkaran.`, 'Ingkaran dari pernyataan tersebut adalah…');
        if (out) { // verifikasi kesetaraan dengan tabel kebenaran
          const target = N(IMP(P, Qv)), fs = [AND(P, N(Qv)), IMP(P, N(Qv)), IMP(N(P), N(Qv)), AND(N(P), Qv), IMP(Qv, P)];
          if (!equiv(2, fs[0], target) || fs.slice(1).some((g) => equiv(2, g, target))) out = null;
        }
      } else if (type === 'kontrapos') {
        an = { k: 'tabel', mode: 'kontrapos', p, q };
        out = propQ(2, [], `Pernyataan: "Jika ${p[0]}, maka ${q[0]}."`,
          [{ t: `jika ${q[1]}, maka ${p[1]}.`, f: null }, { t: `jika ${q[0]}, maka ${p[0]}.`, f: null }, { t: `jika ${p[1]}, maka ${q[1]}.`, f: null }, { t: `${p[0]} dan ${q[1]}.`, f: null }, { t: `jika ${p[0]}, maka ${q[1]}.`, f: null }],
          `Pernyataan "jika p maka q" setara (ekuivalen) dengan kontraposisinya: "jika bukan q, maka bukan p".\nJadi: jika ${q[1]}, maka ${p[1]}.\nJebakan: konvers ("jika q maka p") dan invers ("jika bukan p maka bukan q") tidak setara.`, 'Pernyataan yang setara (ekuivalen) dengan pernyataan tersebut adalah…');
        if (out) {
          const target = IMP(P, Qv), fs = [IMP(N(Qv), N(P)), IMP(Qv, P), IMP(N(P), N(Qv)), AND(P, N(Qv)), IMP(P, N(Qv))];
          if (!equiv(2, fs[0], target) || fs.slice(1).some((g) => equiv(2, g, target))) out = null;
        }
      } else {
        const G = pick([['peserta rapat', 'hadir tepat waktu', 'tidak hadir tepat waktu'], ['pegawai baru', 'sudah menerima kartu identitas', 'belum menerima kartu identitas'], ['berkas pelamar', 'memenuhi syarat', 'tidak memenuhi syarat'], ['kendaraan dinas', 'lulus uji emisi', 'tidak lulus uji emisi']]);
        const [g, a, na] = G;
        out = Q('Silogisme', `Pernyataan: "Semua ${g} ${a}."\nIngkaran dari pernyataan tersebut adalah…`,
          [`Ada ${g} yang ${na}.`, `Semua ${g} ${na}.`, `Tidak ada ${g} yang ${a}.`, `Sebagian ${g} ${a}.`, `Semua yang ${a} adalah ${g}.`],
          `Ingkaran "semua A adalah B" adalah "ada (sebagian) A yang bukan B" — cukup satu contoh yang tidak memenuhi.\nJadi: ada ${g} yang ${na}.\nJebakan: "semua ${g} ${na}" terlalu kuat; itu lawan (kontrari), bukan ingkaran.`);
        // verifikasi: negasi all(0,1) = somenot(0,1); "semua tidak" = no(0,1) tidak setara
        if (!entails(2, [S('somenot', 0, 1)], S('somenot', 0, 1), false) || entails(2, [S('somenot', 0, 1)], S('no', 0, 1), true)) out = null;
      }
      if (out) { if (an) out.anim = an; return out; }
    }
    return silKategoris();
  }
  function silogisme() { return Math.random() < 0.55 ? silKategoris() : silProposisi(); }

  /* ---------------- Analitis: urutan, jadwal, meja bundar ---------------- */
  function perms(n) {
    const out = [], a = [...Array(n).keys()];
    const go = (k) => { if (k === n) { out.push(a.slice()); return; } for (let i = k; i < n; i++) { [a[k], a[i]] = [a[i], a[k]]; go(k + 1); [a[k], a[i]] = [a[i], a[k]]; } };
    go(0); return out; // out[j][orang] = posisi (0-based)
  }
  const PERM = { 5: perms(5), 6: perms(6) };
  const HARI = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  const SCEN = {
    baris: {
      intro: (n, L) => `${n === 5 ? 'Lima' : 'Enam'} pegawai—${L}—duduk berjajar pada kursi nomor 1 sampai ${n}, berurutan dari kiri ke kanan.`,
      seatName: (k) => `kursi nomor ${k + 1}`, who: (k) => `Siapa yang duduk di kursi nomor ${k + 1}?`,
      t: { r1: (a, b) => `${a} duduk tepat di sebelah kanan ${b}.`, r: (a, b) => `${a} duduk di sebelah kanan ${b} (tidak harus bersebelahan).`, adj: (a, b) => `${a} duduk bersebelahan dengan ${b}.`, nadj: (a, b) => `${a} tidak duduk bersebelahan dengan ${b}.`, gap: (a, b) => `Di antara ${a} dan ${b} ada tepat satu orang.`, end: (a) => `${a} duduk di salah satu kursi ujung.`, nend: (a) => `${a} tidak duduk di kursi ujung.`, at: (a, k) => `${a} duduk di kursi nomor ${k + 1}.`, nat: (a, k) => `${a} tidak duduk di kursi nomor ${k + 1}.` },
      arr: (row) => row.join(' – ') + ' (kiri → kanan)',
    },
    jadwal: {
      intro: (n, L) => `${n === 5 ? 'Lima' : 'Enam'} materi pelatihan—${L}—dijadwalkan hari ${HARI[0]} sampai ${HARI[n - 1]}, satu materi per hari.`,
      seatName: (k) => `hari ${HARI[k]}`, who: (k) => `Materi yang dijadwalkan hari ${HARI[k]} adalah…`,
      t: { r1: (a, b) => `${a} dijadwalkan tepat sehari setelah ${b}.`, r: (a, b) => `${a} dijadwalkan setelah ${b} (tidak harus berurutan).`, adj: (a, b) => `${a} dan ${b} dijadwalkan pada dua hari berurutan.`, nadj: (a, b) => `${a} dan ${b} tidak dijadwalkan pada hari berurutan.`, gap: (a, b) => `Di antara ${a} dan ${b} ada tepat satu hari.`, end: (a) => `${a} dijadwalkan pada hari pertama atau hari terakhir.`, nend: (a) => `${a} tidak dijadwalkan pada hari pertama maupun hari terakhir.`, at: (a, k) => `${a} dijadwalkan hari ${HARI[k]}.`, nat: (a, k) => `${a} tidak dijadwalkan hari ${HARI[k]}.` },
      arr: (row) => row.map((x, i) => `${HARI[i]}: ${x}`).join(', '),
    },
    antre: {
      intro: (n, L) => `${n === 5 ? 'Lima' : 'Enam'} warga—${L}—datang ke loket satu per satu sehingga mendapat nomor antrean 1 sampai ${n}.`,
      seatName: (k) => `nomor antrean ${k + 1}`, who: (k) => `Siapa yang mendapat nomor antrean ${k + 1}?`,
      t: { r1: (a, b) => `${a} datang tepat setelah ${b}.`, r: (a, b) => `${a} datang setelah ${b} (tidak harus tepat setelahnya).`, adj: (a, b) => `Nomor antrean ${a} dan ${b} berurutan.`, nadj: (a, b) => `Nomor antrean ${a} dan ${b} tidak berurutan.`, gap: (a, b) => `Di antara ${a} dan ${b} ada tepat satu orang.`, end: (a) => `${a} datang paling awal atau paling akhir.`, nend: (a) => `${a} tidak datang paling awal maupun paling akhir.`, at: (a, k) => `${a} mendapat nomor antrean ${k + 1}.`, nat: (a, k) => `${a} tidak mendapat nomor antrean ${k + 1}.` },
      arr: (row) => row.map((x, i) => `${i + 1}. ${x}`).join(', '),
    },
  };
  const NAMA_ORANG = ['Ani', 'Bima', 'Citra', 'Doni', 'Eka', 'Fajar', 'Gita', 'Hana', 'Irfan', 'Joko', 'Kiki', 'Lina'];
  const MATERI = ['K', 'L', 'M', 'N', 'O', 'P'];
  function clueSet(n, truth, sc, names) {
    const C = [], pos = truth;
    const add = (type, a, b, f, w) => C.push({ type, txt: b === undefined ? sc.t[type](names[a]) : typeof b === 'number' && (type === 'at' || type === 'nat') ? sc.t[type](names[a], b) : sc.t[type](names[a], names[b]), f, a, b, w });
    for (let a = 0; a < n; a++) {
      for (let b = 0; b < n; b++) {
        if (a === b) continue;
        if (pos[a] === pos[b] + 1) add('r1', a, b, (P) => P[a] === P[b] + 1, 3);
        if (pos[a] > pos[b] + 1) add('r', a, b, (P) => P[a] > P[b], 2);
        if (a < b && Math.abs(pos[a] - pos[b]) === 1) add('adj', a, b, (P) => Math.abs(P[a] - P[b]) === 1, 2);
        if (a < b && Math.abs(pos[a] - pos[b]) > 1) add('nadj', a, b, (P) => Math.abs(P[a] - P[b]) > 1, 2);
        if (a < b && Math.abs(pos[a] - pos[b]) === 2) add('gap', a, b, (P) => Math.abs(P[a] - P[b]) === 2, 2);
      }
      if (pos[a] === 0 || pos[a] === n - 1) add('end', a, undefined, (P) => P[a] === 0 || P[a] === n - 1, 1);
      else add('nend', a, undefined, (P) => P[a] !== 0 && P[a] !== n - 1, 1);
      add('at', a, pos[a], (P) => P[a] === pos[a], 0.6);
      const k = pick([...Array(n).keys()].filter((x) => x !== pos[a]));
      add('nat', a, k, (P) => P[a] !== k, 1);
    }
    // acak berbobot
    return C.map((c) => ({ c, r: Math.random() ** (1 / c.w) })).sort((x, y) => y.r - x.r).map((x) => x.c);
  }
  function analitisLinear() {
    for (let tries = 0; tries < 40; tries++) {
      const scK = pick(['baris', 'baris', 'jadwal', 'antre']), sc = SCEN[scK], n = pick([5, 5, 6]);
      const names = scK === 'jadwal' ? MATERI.slice(0, n) : shuffle(NAMA_ORANG).slice(0, n).sort();
      const all = PERM[n], truth = pick(all), k = R(0, n - 1), target = truth.indexOf(k);
      const pool = clueSet(n, truth, sc, names).filter((c) => !(c.type === 'at' && c.b === k));
      let used = [], sols = all;
      const determined = (ss) => ss.every((P) => P[target] === k);
      for (const c of pool) {
        if (used.filter((u) => u.type === 'at').length >= 1 && c.type === 'at') continue;
        const ns = sols.filter((P) => c.f(P));
        if (ns.length === sols.length) continue;
        used.push(c); sols = ns;
        if (determined(sols)) break;
      }
      if (!determined(sols)) continue;
      // buang syarat yang tidak diperlukan
      for (const c of shuffle(used)) {
        const rest = used.filter((u) => u !== c), ss = all.filter((P) => rest.every((u) => u.f(P)));
        if (determined(ss)) { used = rest; sols = ss; }
      }
      if (used.length < 3 || used.length > 6) continue;
      used = shuffle(used);
      const opts = [names[target], ...shuffle(names.filter((_, i) => i !== target)).slice(0, 4)];
      const row = (P) => { const r = []; P.forEach((p, i) => (r[p] = names[i])); return r; };
      const tightest = used.map((c) => ({ c, m: all.filter((P) => c.f(P)).length })).sort((x, y) => x.m - y.m)[0];
      let p = `Mulai dari syarat yang paling mengikat: "${tightest.c.txt.replace(/\.$/, '')}" (hanya ${tightest.m} dari ${all.length} susunan yang memenuhinya). Lalu uji syarat lain satu per satu.\n`;
      p += sols.length === 1
        ? `Satu-satunya susunan yang memenuhi semua syarat: ${sc.arr(row(sols[0]))}.\nJadi ${sc.seatName(k)}: ${names[target]}.`
        : `Ada ${sols.length} susunan yang memenuhi semua syarat:\n${sols.slice(0, 4).map((P) => '• ' + sc.arr(row(P))).join('\n')}\nPada semua susunan itu, ${sc.seatName(k)} selalu ${names[target]}. Jadi jawabannya pasti ${names[target]}.`;
      p += scK === 'baris' ? `\nJebakan umum: "tepat di sebelah kanan" berbeda dengan "di sebelah kanan (tidak harus bersebelahan)"; jangan lupa cek syarat kursi ujung.` : `\nJebakan umum: "tepat setelah" berbeda dengan "setelah (tidak harus tepat)"; jangan lupa cek syarat urutan pertama dan terakhir.`;
      const pairT = ['r1', 'r', 'adj', 'nadj', 'gap'];
      return Q('Analitis', `${sc.intro(n, names.join(', ').replace(/, ([^,]+)$/, ', dan $1'))}\n${used.map((c) => '• ' + c.txt).join('\n')}\n${sc.who(k)}`, opts, p,
        { anim: { k: 'seat', lay: scK, n, row: row(sols[0]), nsol: sols.length, seat: k, ans: names[target], clues: used.map((c) => ({ txt: c.txt, who: [names[c.a]].concat(pairT.includes(c.type) ? [names[c.b]] : []), at: c.type === 'at' || c.type === 'nat' ? c.b : null })) } });
    }
    return analitisBundar();
  }
  // Meja bundar 6 kursi, semua menghadap ke tengah. Posisi 0..5 searah jarum jam (dilihat dari atas).
  // Kanan seseorang = arah berlawanan jarum jam (posisi − 1).
  function analitisBundar() {
    const n = 6, all = PERM[6].filter((P) => P[0] === 0); // putaran dianggap sama: orang pertama dikunci di kursi 0
    for (let tries = 0; tries < 60; tries++) {
      const names = shuffle(NAMA_ORANG).slice(0, n).sort(), truth = pick(all), m6 = (x) => ((x % 6) + 6) % 6;
      const C = [];
      for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) {
        if (a === b) continue;
        const d = m6(truth[a] - truth[b]);
        if (d === 5) C.push({ a, b, txt: `${names[a]} duduk tepat di sebelah kanan ${names[b]}.`, f: (P) => m6(P[a] - P[b]) === 5, w: 3 });
        if (d === 1) C.push({ a, b, txt: `${names[a]} duduk tepat di sebelah kiri ${names[b]}.`, f: (P) => m6(P[a] - P[b]) === 1, w: 3 });
        if (a < b && d === 3) C.push({ a, b, txt: `${names[a]} duduk berhadapan dengan ${names[b]}.`, f: (P) => m6(P[a] - P[b]) === 3, w: 3 });
        if (a < b && (d === 2 || d === 4)) C.push({ a, b, txt: `${names[a]} dan ${names[b]} tidak bersebelahan dan tidak berhadapan.`, f: (P) => [2, 4].includes(m6(P[a] - P[b])), w: 1 });
        if (a < b && d !== 1 && d !== 5) C.push({ a, b, txt: `${names[a]} tidak duduk bersebelahan dengan ${names[b]}.`, f: (P) => ![1, 5].includes(m6(P[a] - P[b])), w: 1.5 });
      }
      const X = R(0, n - 1), qt = pick(['hadap', 'kanan', 'kiri']);
      const rel = { hadap: 3, kanan: 5, kiri: 1 }[qt];
      const target = truth.findIndex((p) => m6(p - truth[X]) === rel);
      const pool = C.map((c) => ({ c, r: Math.random() ** (1 / c.w) })).sort((x, y) => y.r - x.r).map((x) => x.c)
        .filter((c) => !((c.a === X && c.b === target) || (c.a === target && c.b === X))); // jangan beri jawaban secara langsung
      const determined = (ss) => ss.every((P) => P.findIndex((p) => m6(p - P[X]) === rel) === target);
      let used = [], sols = all;
      for (const c of pool) { const ns = sols.filter((P) => c.f(P)); if (ns.length === sols.length) continue; used.push(c); sols = ns; if (determined(sols)) break; }
      if (!determined(sols)) continue;
      for (const c of shuffle(used)) { const rest = used.filter((u) => u !== c), ss = all.filter((P) => rest.every((u) => u.f(P))); if (determined(ss)) { used = rest; sols = ss; } }
      if (used.length < 3 || used.length > 6) continue;
      const qtxt = { hadap: `Siapa yang duduk berhadapan dengan ${names[X]}?`, kanan: `Siapa yang duduk tepat di sebelah kanan ${names[X]}?`, kiri: `Siapa yang duduk tepat di sebelah kiri ${names[X]}?` }[qt];
      const opts = [names[target], ...shuffle(names.filter((_, i) => i !== target && i !== X)).slice(0, 4)];
      const ring = (P) => { const r = []; P.forEach((p, i) => (r[p] = names[i])); const s = r.indexOf(names[X]); return [...r.slice(s), ...r.slice(0, s)].join(' → '); };
      const p = `Semua orang menghadap ke tengah meja. Karena itu, "kanan" seseorang adalah arah berlawanan jarum jam (dilihat dari atas), dan "kiri" adalah arah searah jarum jam.\n` +
        (sols.length === 1 ? `Susunan yang memenuhi semua syarat (searah jarum jam mulai dari ${names[X]}): ${ring(sols[0])}.` : `Ada ${sols.length} susunan yang memenuhi syarat, misalnya (searah jarum jam mulai dari ${names[X]}):\n${sols.slice(0, 3).map((P) => '• ' + ring(P)).join('\n')}\nPada semua susunan, jawabannya tetap sama.`) +
        `\nJadi yang duduk ${qt === 'hadap' ? 'berhadapan dengan' : `tepat di sebelah ${qt}`} ${names[X]} adalah ${names[target]}.\nJebakan: membayangkan kanan–kiri dari sudut pandang kita yang melihat gambar, bukan dari orang yang duduk menghadap meja.`;
      const usedS = shuffle(used), seatOf = []; sols[0].forEach((pp, i) => (seatOf[pp] = names[i]));
      return Q('Analitis', `Enam orang—${names.join(', ').replace(/, ([^,]+)$/, ', dan $1')}—duduk mengelilingi meja bundar dengan jarak sama, semuanya menghadap ke tengah meja.\n${usedS.map((c) => '• ' + c.txt).join('\n')}\n${qtxt}`, opts, p,
        { anim: { k: 'round', ring: seatOf, nsol: sols.length, X: names[X], ans: names[target], qt, clues: usedS.map((c) => ({ txt: c.txt, who: [names[c.a], names[c.b]] })) } });
    }
    return analitisLinear();
  }
  function analitis() { return Math.random() < 0.7 ? analitisLinear() : analitisBundar(); }

  window.GEN.add('Silogisme', silogisme);
  window.GEN.add('Analitis', analitis);
})();
