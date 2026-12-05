/* =====================================================================
   ARENA: permainan belajar.
   Semua mode memakai prinsip yang terbukti membantu mengingat:
   menguji diri (retrieval practice), umpan balik langsung, mengukur
   keyakinan, dan mengulang yang salah lebih sering.
   ===================================================================== */
(function () {
  const A = () => window.APP;
  const $ = (r, s) => r.querySelector(s), $$ = (r, s) => [...r.querySelectorAll(s)];
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const rnd = (a, b) => a + Math.random() * (b - a);
  let root = null, G = null, tickT = 0;
  const cfg = { bohong: 'Semua', kembar: 'Pasal UUD', yakin: 'Campur', elim: 'Campur', lvl: 'Sedang' };

  /* ---------------- profil: XP, level, lencana ---------------- */
  const LV = [0, 100, 250, 500, 900, 1400, 2000, 2800, 3800, 5000];
  const LV_T = ['Pendaftar', 'Peserta Pemula', 'Penghafal Pasal', 'Penakluk Deret', 'Ahli Silogisme', 'Juara Kelas', 'Calon Lulus SKD', 'Penembus Ambang', 'Pemburu Skor 450', 'Legenda SKD'];
  const BADGES = [
    { id: 'perdana', t: 'Langkah Pertama', d: 'Menyelesaikan permainan pertama.' },
    { id: 'detektor', t: 'Detektor Bohong', d: 'Benar atau Bohong tanpa satu pun kesalahan.' },
    { id: 'foto', t: 'Ingatan Fotografis', d: 'Kartu Kembar dengan bintang tiga.' },
    { id: 'kalibrasi', t: 'Kalibrasi Jitu', d: 'Minimal 4 kali "Yakin sekali" dan 80% di antaranya benar.' },
    { id: 'juara', t: 'Bertahan Sampai Akhir', d: 'Menjuarai Arena Eliminasi.' },
    { id: 'tangga', t: 'Tangga Sempurna', d: 'Menyusun urutan skor TKP persis benar.' },
    { id: 'kilat', t: 'Otak Kilat', d: 'Menjawab 15 soal benar dalam Kilat 60.' },
    { id: 'rajin', t: 'Gemar Berlatih', d: 'Menyelesaikan 10 permainan.' },
  ];
  const P = () => { const S = A().S; S.arena = S.arena || {}; const a = S.arena; a.xp = a.xp || 0; a.best = a.best || {}; a.badges = a.badges || {}; a.plays = a.plays || 0; a.miss = a.miss || {}; return a; };
  const level = (xp) => { let i = 0; while (i + 1 < LV.length && xp >= LV[i + 1]) i++; return i; };
  function award(id, got) { const p = P(); if (!p.badges[id]) { p.badges[id] = A().todayStr(); got.push(id); } }
  function finish(mode, score, xp, extra = {}) {
    const p = P(), before = level(p.xp), got = [];
    p.xp += Math.max(5, Math.round(xp)); p.plays++;
    const prevBest = p.best[mode] || 0, isBest = score > prevBest; if (isBest) p.best[mode] = score;
    award('perdana', got); if (p.plays >= 10) award('rajin', got);
    (extra.badges || []).forEach((b) => award(b, got));
    A().markActive(); A().save(); A().updateStreak();
    const up = level(p.xp) > before;
    if (up || extra.win) { setTimeout(A().confetti, 250); if (window.SFX && mode !== 'online') SFX.win(); }
    stopTick();
    G = { mode: 'end', from: mode, score, xp: Math.max(5, Math.round(xp)), isBest, prevBest, up, got, title: extra.title, sub: extra.sub, body: extra.body || '' };
    draw();
  }

  /* ---------------- data soal ---------------- */
  const SUBS = { TWK: 'TWK', TIU: 'TIU', TKP: 'TKP' };
  function questions(s, n) {
    if (s === 'Campur') { const out = [], k = { TWK: Math.round(n * 0.3), TKP: Math.round(n * 0.3) }; k.TIU = n - k.TWK - k.TKP; ['TWK', 'TIU', 'TKP'].forEach((x) => out.push(...A().draw(x, '', k[x]))); return A().shuffle(out); }
    return A().shuffle(A().draw(SUBS[s], '', n));
  }
  const ok = (q, i) => (q.s === 'TKP' ? (q.o[i] ? q.o[i].sc >= 4 : false) : !!(q.o[i] && q.o[i].ok));
  const tkpSc = (q, i) => (q.o[i] ? q.o[i].sc : 0);
  function factPool(cat) { const F = window.FAKTA || []; return cat === 'Semua' ? F : F.filter((f) => f.c === cat); }
  function weightedFacts(pool, n) {
    const miss = P().miss, bag = [];
    pool.forEach((f) => { const w = 1 + Math.min(3, miss[f.id] || 0) * 2; for (let i = 0; i < w; i++) bag.push(f); });
    const out = [], used = new Set();
    for (let g = 0; out.length < Math.min(n, pool.length) && g < 500; g++) { const f = pick(bag); if (!used.has(f.id)) { used.add(f.id); out.push(f); } }
    return out;
  }

  /* ---------------- timer ---------------- */
  function startTick(fn) { stopTick(); tickT = setInterval(() => { if (!root || !root.isConnected || !G) return stopTick(); fn(); }, 100); }
  function stopTick() { clearInterval(tickT); tickT = 0; }

  /* ================= LOBI ================= */
  const ART = {
    bohong: '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M8 26c0-9 10-15 24-15s24 6 24 15c0 14-11 27-24 27S8 40 8 26z" fill="#fff" stroke="currentColor" stroke-width="3"/><path d="M18 27c3-4 9-4 12 0M34 27c3-4 9-4 12 0" stroke="currentColor" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M24 40c5 4 11 4 16 0" stroke="currentColor" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M32 4v6" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>',
    kembar: '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="6" y="12" width="26" height="36" rx="5" fill="#fff" stroke="currentColor" stroke-width="3" transform="rotate(-8 19 30)"/><rect x="32" y="14" width="26" height="36" rx="5" fill="currentColor" transform="rotate(8 45 32)"/><path d="M14 30h10M18 25v10" stroke="currentColor" stroke-width="3" stroke-linecap="round" transform="rotate(-8 19 30)"/><path d="M41 32l4 4 7-8" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round" transform="rotate(8 45 32)"/></svg>',
    yakin: '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M8 44a24 24 0 0 1 48 0" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round"/><path d="M32 44l14-16" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><circle cx="32" cy="44" r="5" fill="currentColor"/><path d="M8 44h8M48 44h8" stroke="currentColor" stroke-width="3"/></svg>',
    elim: '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M12 22l10 9 10-17 10 17 10-9-4 24H16z" fill="#fff" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/><rect x="16" y="48" width="32" height="7" rx="2" fill="currentColor"/><circle cx="12" cy="20" r="3.5" fill="currentColor"/><circle cx="32" cy="12" r="3.5" fill="currentColor"/><circle cx="52" cy="20" r="3.5" fill="currentColor"/></svg>',
    tangga: '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M18 6v52M46 6v52" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><path d="M18 14h28M18 26h28M18 38h28M18 50h28" stroke="currentColor" stroke-width="4"/><text x="32" y="19" font-size="9" text-anchor="middle" font-weight="800" fill="currentColor">5</text></svg>',
    kilat: '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M36 4L12 36h16l-6 24 26-34H32z" fill="#fff" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/></svg>',
  };
  const GAMES = [
    { id: 'bohong', t: 'Benar atau Bohong?', d: 'Satu pernyataan, dua tombol, 12 detik. Separuh pernyataan adalah "kebohongan" yang dibuat nyaris sama dengan fakta aslinya: pasal tertukar, tanggal bergeser, lembaga mirip.', why: 'Setiap jawaban disusul jembatan keledai. Fakta yang pernah salah akan muncul lebih sering di permainan berikutnya.', opt: 'bohong', opts: ['Semua', 'Pasal UUD', 'Perumusan Dasar Negara', 'Sejarah Pergerakan', 'Bela Negara & ASN', 'Kata Baku'], s: 'TWK' },
    { id: 'kembar', t: 'Kartu Kembar', d: 'Buka dua kartu, cari pasangannya: pasal dengan isinya, peristiwa dengan tanggalnya, kata tidak baku dengan bentuk bakunya.', why: 'Mengingat letak kartu memaksa otak mengulang pasangan fakta berkali-kali dalam waktu singkat.', opt: 'kembar', opts: ['Pasal UUD', 'Perumusan Dasar Negara', 'Sejarah Pergerakan', 'Bela Negara & ASN', 'Kata Baku'], s: 'TWK' },
    { id: 'yakin', t: 'Seberapa Yakin?', d: 'Jawab soal, lalu pasang tingkat keyakinanmu. Benar saat yakin, poin bertambah banyak. Salah saat yakin, poin terpotong banyak.', why: 'Kesalahan yang dibuat dengan penuh keyakinan justru paling mudah diingat setelah dikoreksi. Hasil akhirnya menunjukkan materi yang kamu kira sudah paham.', opt: 'yakin', opts: ['Campur', 'TWK', 'TIU', 'TKP'], s: 'TIU' },
    { id: 'elim', t: 'Arena Eliminasi', d: 'Kamu melawan lima rival dalam lima babak. Setiap babak, skor terendah tersingkir. Jawab benar dan cepat untuk bertahan sampai akhir.', why: 'Tekanan waktu melatih kecepatan seperti di CAT, dan rival membuat latihan terasa seperti pertandingan.', opt: 'elim', opts: ['Campur', 'TWK', 'TIU', 'TKP'], lv: true, s: 'TKP' },
    { id: 'tangga', t: 'Tangga TKP', d: 'Susun lima pilihan jawaban TKP dari yang terbaik (skor 5) sampai yang terburuk (skor 1).', why: 'Kamu tidak hanya mencari jawaban terbaik, tetapi memahami kenapa skor 4 kalah dari skor 5. Itu kunci TKP.', s: 'TKP' },
    { id: 'kilat', t: 'Kilat 60', d: 'Enam puluh detik untuk soal hitung dan deret sebanyak mungkin. Jawaban benar berturut-turut melipatgandakan poin; jawaban salah memotong 3 detik.', why: 'Hitungan dasar yang otomatis menghemat waktu untuk soal TIU yang sulit.', s: 'TIU' },
  ];
  function lobby() {
    const p = P(), lv = level(p.xp), nx = LV[lv + 1], pct = nx ? ((p.xp - LV[lv]) / (nx - LV[lv])) * 100 : 100;
    const nb = Object.keys(p.badges).length;
    return `<div class="wrap">
      <div class="page-h"><h1>Arena</h1><p class="sub">Belajar lewat tantangan singkat. Setiap permainan memakai cara yang terbukti membantu mengingat: menguji diri, mengukur keyakinan, dan mengulang yang salah.</p></div>
      <div class="ar-top">
        <section class="card ar-prof"><div class="ar-lv"><b>${lv + 1}</b><span>Level</span></div>
          <div class="ar-prof-m"><h2>${LV_T[lv]}</h2><div class="ar-xp" role="progressbar" aria-valuenow="${p.xp}" aria-valuemin="${LV[lv]}" aria-valuemax="${nx || p.xp}"><span style="width:${pct}%"></span></div>
          <p class="small muted">${p.xp} XP${nx ? ` · ${nx - p.xp} XP lagi ke "${LV_T[lv + 1]}"` : ' · level tertinggi'} · ${p.plays} permainan selesai</p>
          <ul class="ar-bests">${GAMES.map((g) => `<li><span>${g.t}</span><b>${p.best[g.id] ? (g.id === 'elim' ? `#${7 - p.best[g.id]}` : p.best[g.id]) : '–'}</b></li>`).join('')}</ul>
          <p class="small muted" style="margin:var(--sp0) 0 0">Saran urutan: mulai dari <b>Benar atau Bohong</b> untuk hafalan TWK, lanjut <b>Tangga TKP</b>, lalu tutup dengan <b>Arena Eliminasi</b> sebagai simulasi kecepatan.</p></div></section>
        <section class="card ar-badges"><h3>Lencana <span class="small muted">${nb}/${BADGES.length}</span></h3><ul>${BADGES.map((b) => `<li class="${p.badges[b.id] ? 'got' : ''}" title="${A().esc(b.d)}"><span class="ar-bi" aria-hidden="true">${p.badges[b.id] ? '★' : '☆'}</span><span><b>${b.t}</b><small>${b.d}</small></span></li>`).join('')}</ul></section>
      </div>
      ${window.ARENA_ONLINE ? window.ARENA_ONLINE.lobbyHTML() : ''}
      <h2 class="ar-sec-h">Permainan latihan</h2>
      <div class="ar-games">${GAMES.map((g) => `<article class="ar-card g-${g.id}">
        <div class="ar-art">${ART[g.id]}</div>
        <div class="ar-card-m"><h3>${g.t}</h3><span class="tag tag-${g.s}">${g.id === 'yakin' || g.id === 'elim' ? 'TWK · TIU · TKP' : g.s}</span></div>
        <p>${g.d}</p><p class="ar-why"><b>Kenapa bikin ingat:</b> ${g.why}</p>
        ${g.opt ? `<div class="ar-chips" role="group" aria-label="Pilihan materi">${g.opts.map((o) => `<button class="chip${cfg[g.opt] === o ? ' on' : ''}" data-ar="cfg" data-k="${g.opt}" data-v="${A().esc(o)}" aria-pressed="${cfg[g.opt] === o}">${A().esc(o)}</button>`).join('')}</div>` : ''}
        ${g.lv ? `<div class="ar-chips" role="group" aria-label="Kekuatan rival">${['Santai', 'Sedang', 'Sengit'].map((o) => `<button class="chip${cfg.lvl === o ? ' on' : ''}" data-ar="cfg" data-k="lvl" data-v="${o}" aria-pressed="${cfg.lvl === o}">Rival ${o.toLowerCase()}</button>`).join('')}</div>` : ''}
        <div class="ar-card-f"><button class="btn" data-ar="start" data-g="${g.id}">Main</button><span class="small muted">${p.best[g.id] ? (g.id === 'elim' ? `Peringkat terbaik: ${7 - p.best[g.id]}` : `Rekor: ${p.best[g.id]}`) : 'Belum ada rekor'}</span></div>
      </article>`).join('')}</div>
      <p class="small muted" style="margin-top:var(--sp2)">Soal TWK, TIU, dan TKP di Arena diambil dari bank soal dan generator yang sama dengan menu Latihan, jadi hasilnya ikut tercatat di Statistik dan daftar soal salah.</p>
    </div>`;
  }

  /* ================= 1. BENAR ATAU BOHONG ================= */
  const BB_N = 12, BB_T = 12;
  function startBohong() {
    const facts = weightedFacts(factPool(cfg.bohong), BB_N);
    G = { mode: 'bohong', rounds: facts.map((f) => { const truth = Math.random() < 0.5; return { f, truth, txt: truth ? f.t : pick(f.f) }; }), i: 0, lives: 3, score: 0, streak: 0, wrong: [], ans: null, t0: Date.now() };
    draw(); bbTick();
  }
  function bbTick() { startTick(() => { if (G.mode !== 'bohong' || G.ans) return; const left = BB_T - (Date.now() - G.t0) / 1000; const bar = root.querySelector('.ar-timer span'); if (bar) bar.style.width = `${Math.max(0, left / BB_T) * 100}%`; if (left <= 0) bbAnswer(null); }); }
  function bbAnswer(v) {
    if (G.ans) return;
    const R = G.rounds[G.i], right = v === null ? false : v === R.truth, secs = (Date.now() - G.t0) / 1000;
    G.ans = { v, right };
    const p = P();
    if (window.SFX) (right ? SFX.ok : SFX.bad)();
    if (right) { G.streak++; const mult = 1 + Math.floor(G.streak / 3); G.score += 10 * mult + Math.max(0, Math.round((BB_T - secs) / 2)); p.miss[R.f.id] = Math.max(0, (p.miss[R.f.id] || 0) - 1); }
    else { G.streak = 0; G.lives--; G.wrong.push(R); p.miss[R.f.id] = (p.miss[R.f.id] || 0) + 1; }
    A().save(); draw();
  }
  function bbNext() {
    if (G.lives <= 0 || G.i + 1 >= G.rounds.length) {
      const done = G.i + 1, right = done - G.wrong.length;
      return finish('bohong', G.score, G.score / 2 + right * 2, { badges: G.wrong.length === 0 && done === BB_N ? ['detektor'] : [], title: G.lives <= 0 ? 'Nyawa habis!' : G.wrong.length === 0 ? 'Tak satu pun bohong lolos!' : 'Ronde selesai!', sub: `${right} dari ${done} pernyataan kamu nilai dengan tepat.`, body: G.wrong.length ? `<h3>Fakta yang perlu diulang</h3><ul class="ar-facts">${G.wrong.map((R) => `<li><p>${A().esc(R.f.t)}</p><p class="small"><b>Cara mengingat:</b> ${A().esc(R.f.m)}</p></li>`).join('')}</ul><p class="small muted">Fakta-fakta ini akan lebih sering muncul di permainan berikutnya sampai kamu menjawabnya dengan benar.</p>` : '' });
    }
    G.i++; G.ans = null; G.t0 = Date.now(); draw(); bbTick();
  }
  function viewBohong() {
    const R = G.rounds[G.i], a = G.ans, mult = 1 + Math.floor(G.streak / 3);
    return `<div class="wrap ar-game g-bohong">${hud(`Pernyataan ${G.i + 1} dari ${G.rounds.length}`, `<span class="ar-hearts" aria-label="${G.lives} nyawa">${'♥'.repeat(G.lives)}<i>${'♥'.repeat(3 - G.lives)}</i></span><span class="ar-stat"><b>${G.score}</b> poin</span>${G.streak >= 3 ? `<span class="ar-combo">beruntun ×${mult}</span>` : ''}`)}
      <div class="ar-timer${a ? ' stop' : ''}"><span style="width:${a ? 0 : 100}%"></span></div>
      <article class="bb-card${a ? (a.right ? ' is-ok' : ' is-bad') : ''}"><span class="bb-cat">${A().esc(R.f.c)}</span><p class="bb-stmt">${A().esc(R.txt)}</p>${a ? `<span class="bb-stamp">${R.truth ? 'BENAR' : 'BOHONG'}</span>` : ''}</article>
      ${!a ? `<div class="bb-btns"><button class="bb-yes" data-ar="bb" data-v="1">Benar<kbd>←</kbd></button><button class="bb-no" data-ar="bb" data-v="0">Bohong<kbd>→</kbd></button></div>`
      : `<div class="bb-res"><p class="bb-verdict">${a.v === null ? 'Waktu habis!' : a.right ? (R.truth ? 'Tepat, ini fakta yang benar.' : 'Tepat, kamu menangkap kebohongannya!') : R.truth ? 'Kena! Pernyataan itu justru benar.' : 'Kena! Itu kebohongan yang menyamar.'}</p>
        ${!R.truth ? `<p><b>Faktanya:</b> ${A().esc(R.f.t)}</p>` : ''}<p class="bb-mn"><b>Cara mengingat:</b> ${A().esc(R.f.m)}</p>
        <button class="btn" data-ar="bb-next" id="ar-next">${G.lives <= 0 || G.i + 1 >= G.rounds.length ? 'Lihat hasil' : 'Pernyataan berikutnya'}</button></div>`}
    </div>`;
  }

  /* ================= 2. KARTU KEMBAR ================= */
  function startKembar() {
    const facts = A().shuffle(factPool(cfg.kembar)).slice(0, 6), baku = cfg.kembar === 'Kata Baku';
    const cards = A().shuffle(facts.flatMap((f) => [{ id: f.id, side: 'k', txt: f.k, lab: baku ? 'tidak baku' : '' }, { id: f.id, side: 'v', txt: f.v, lab: baku ? 'baku' : '' }]));
    G = { mode: 'kembar', facts, cards, open: [], done: new Set(), moves: 0, t0: Date.now(), last: null, lock: false };
    draw(); startTick(() => { const t = root.querySelector('.kb-time'); if (t) t.textContent = fmtT((Date.now() - G.t0) / 1000); });
  }
  const fmtT = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  const kbBtn = (i) => root.querySelector(`.kb-card[data-i="${i}"]`);
  function kbHud() {
    const m = root.querySelector('.kb-moves'), d = root.querySelector('.kb-pairs'), side = root.querySelector('.kb-side');
    if (m) m.textContent = G.moves; if (d) d.textContent = `${G.done.size}/${G.facts.length}`;
    if (side && G.last) side.innerHTML = `<h3>Jembatan keledai</h3><p><b>${A().esc(G.last.k)}</b> → ${A().esc(G.last.v)}</p><p class="small">${A().esc(G.last.m)}</p>`;
  }
  function kbFlip(i) {
    if (G.lock || G.open.includes(i) || G.done.has(G.cards[i].id)) return;
    G.open.push(i); if (window.SFX) SFX.flip(); const b0 = kbBtn(i); b0.classList.add('up'); b0.setAttribute('aria-label', G.cards[i].txt);
    if (G.open.length < 2) return;
    G.moves++;
    const [ia, ib] = G.open, [a, b] = G.open.map((k) => G.cards[k]);
    if (a.id === b.id) {
      G.done.add(a.id); G.open = []; G.last = G.facts.find((f) => f.id === a.id);
      [ia, ib].forEach((k) => kbBtn(k).classList.add('done')); kbHud(); if (window.SFX) SFX.ok();
      if (G.done.size === G.facts.length) {
        const secs = (Date.now() - G.t0) / 1000, stars = G.moves <= 9 ? 3 : G.moves <= 13 ? 2 : 1;
        const score = Math.max(10, Math.round(1000 - G.moves * 30 - secs * 2));
        setTimeout(() => G && G.mode === 'kembar' && finish('kembar', score, 30 + stars * 15, { badges: stars === 3 ? ['foto'] : [], title: `${'★'.repeat(stars)}${'☆'.repeat(3 - stars)} Semua pasangan ketemu!`, sub: `${G.moves} langkah dalam ${fmtT(secs)}. Bintang tiga butuh maksimal 9 langkah.`, body: `<h3>Pasangan yang baru kamu buka</h3><ul class="ar-facts">${G.facts.map((f) => `<li><p><b>${A().esc(f.k)}</b> → ${A().esc(f.v)}</p><p class="small"><b>Cara mengingat:</b> ${A().esc(f.m)}</p></li>`).join('')}</ul>` }), 700);
      }
    } else {
      G.lock = true; kbHud(); [ia, ib].forEach((k) => kbBtn(k).classList.add('miss'));
      setTimeout(() => { if (!G || G.mode !== 'kembar') return; [ia, ib].forEach((k) => { const el = kbBtn(k); if (el) { el.classList.remove('up', 'miss'); el.setAttribute('aria-label', 'Kartu tertutup'); } }); G.open = []; G.lock = false; }, 1000);
    }
  }
  function viewKembar() {
    return `<div class="wrap ar-game g-kembar">${hud(`Kartu Kembar · ${A().esc(cfg.kembar)}`, `<span class="ar-stat"><b class="kb-moves">${G.moves}</b> langkah</span><span class="ar-stat"><b class="kb-time">${fmtT((Date.now() - G.t0) / 1000)}</b></span><span class="ar-stat"><b class="kb-pairs">${G.done.size}/${G.facts.length}</b> pasangan</span>`)}
      <div class="kb-wrap"><div class="kb-grid">${G.cards.map((c, i) => { const up = G.open.includes(i) || G.done.has(c.id); return `<button class="kb-card${up ? ' up' : ''}${G.done.has(c.id) ? ' done' : ''}" data-ar="kb" data-i="${i}" aria-label="${up ? A().esc(c.txt) : 'Kartu tertutup'}"><span class="kb-in"><span class="kb-back" aria-hidden="true">?</span><span class="kb-face">${c.lab ? `<small>${c.lab}</small>` : ''}${A().esc(c.txt)}</span></span></button>`; }).join('')}</div>
      <aside class="card kb-side"><h3>Jembatan keledai</h3>${G.last ? `<p><b>${A().esc(G.last.k)}</b> → ${A().esc(G.last.v)}</p><p class="small">${A().esc(G.last.m)}</p>` : '<p class="small muted">Setiap pasangan yang kamu temukan akan disertai cara mudah mengingatnya di sini.</p>'}</aside></div>
    </div>`;
  }

  /* ================= 3. SEBERAPA YAKIN? ================= */
  const CONF = [{ k: 'ragu', t: 'Ragu', p: 0.1, d: 'pasang 10% poin' }, { k: 'cukup', t: 'Cukup yakin', p: 0.25, d: 'pasang 25% poin' }, { k: 'yakin', t: 'Yakin sekali', p: 0.5, d: 'pasang 50% poin' }];
  function startYakin() { G = { mode: 'yakin', qs: questions(cfg.yakin, 10), i: 0, pts: 100, phase: 'pick', pick: null, log: [] }; draw(); }
  function ykStake(k) {
    const q = G.qs[G.i], c = CONF.find((x) => x.k === k), stake = Math.max(5, Math.round(G.pts * c.p));
    let delta;
    if (q.s === 'TKP') { const sc = tkpSc(q, G.pick); delta = sc === 5 ? stake : sc === 4 ? Math.round(stake / 2) : sc === 3 ? 0 : -stake; }
    else delta = ok(q, G.pick) ? stake : -stake;
    if (window.SFX) (delta > 0 ? SFX.ok : delta < 0 ? SFX.bad : SFX.flip)();
    G.pts = Math.max(0, G.pts + delta); G.phase = 'reveal'; G.log.push({ q, pick: G.pick, conf: k, ok: ok(q, G.pick), delta });
    A().track(q, G.pick); A().save(); draw();
  }
  function ykNext() {
    if (G.pts <= 0 || G.i + 1 >= G.qs.length) {
      const by = (k) => G.log.filter((l) => l.conf === k), acc = (arr) => (arr.length ? Math.round((arr.filter((l) => l.ok).length / arr.length) * 100) : null);
      const ys = by('yakin'), right = G.log.filter((l) => l.ok).length, conf = G.log.filter((l) => l.conf === 'yakin' && !l.ok);
      const body = `<h3>Seberapa tepat keyakinanmu?</h3><div class="yk-cal">${CONF.map((c) => { const a = by(c.k), v = acc(a); return `<div><b>${v == null ? '–' : v + '%'}</b><span>${c.t}</span><small>${a.length} soal</small><i style="height:${v || 0}%"></i></div>`; }).join('')}</div>
        <p class="small muted">Idealnya, persentase benar naik dari "Ragu" ke "Yakin sekali". Kalau "Yakin sekali" sering salah, berarti ada materi yang kamu kira sudah paham.</p>
        ${conf.length ? `<h3>Salah saat yakin sekali (prioritas diulang)</h3><div class="revlist">${conf.map((l, i) => `<details class="rev"><summary><span class="dot bad">${i + 1}</span><span class="rev-q">${A().esc(l.q.q.replace(/\*\*/g, '').split('\n').filter(Boolean).pop())}</span></summary><div class="rev-body">${A().qBody(l.q, i + 1, 0)}${A().optsHTML(l.q, l.pick, 'reveal')}${A().feedbackHTML(l.q, l.pick)}</div></details>`).join('')}</div><p class="small muted">Soal-soal ini sudah masuk daftar "Ulangi soal salah" di menu Latihan.</p>` : ''}`;
      return finish('yakin', G.pts, G.pts / 4 + right * 5, { badges: ys.length >= 4 && acc(ys) >= 80 ? ['kalibrasi'] : [], title: G.pts <= 0 ? 'Poin habis!' : `${G.pts} poin keyakinan`, sub: `${right} dari ${G.log.length} jawaban benar${G.pts > 100 ? ', dan keyakinanmu sebagian besar tepat.' : '.'}`, body });
    }
    G.i++; G.phase = 'pick'; G.pick = null; draw(); window.scrollTo(0, 0);
  }
  function viewYakin() {
    const q = G.qs[G.i], last = G.log[G.log.length - 1];
    return `<div class="wrap ar-game g-yakin">${hud(`Soal ${G.i + 1} dari ${G.qs.length}`, `<span class="ar-stat"><b>${G.pts}</b> poin</span>`)}
      <div class="sess-grid"><div><article class="qcard">${A().qBody(q, G.i + 1, G.qs.length)}${A().optsHTML(q, G.pick, G.phase === 'reveal' ? 'reveal' : G.phase === 'stake' ? 'exam' : 'answer')}
        ${G.phase === 'reveal' ? A().feedbackHTML(q, G.pick) : ''}</article>
        ${G.phase === 'stake' ? `<div class="yk-stake"><p><b>Seberapa yakin jawabanmu benar?</b> Kamu bisa mengganti pilihan sebelum memasang keyakinan.</p><div class="yk-btns">${CONF.map((c) => `<button class="yk-b yk-${c.k}" data-ar="yk" data-v="${c.k}"><b>${c.t}</b><small>${c.d} (${Math.max(5, Math.round(G.pts * c.p))})</small></button>`).join('')}</div></div>` : ''}
        ${G.phase === 'reveal' ? `<div class="sess-foot"><span class="yk-delta ${last.delta > 0 ? 'up' : last.delta < 0 ? 'down' : ''}">${last.delta > 0 ? '+' : ''}${last.delta} poin</span><button class="btn" data-ar="yk-next" id="ar-next">${G.pts <= 0 || G.i + 1 >= G.qs.length ? 'Lihat hasil' : 'Soal berikutnya'}</button></div>` : ''}
        ${G.phase === 'pick' ? '<div class="sess-foot"><span class="hint">Pilih jawaban dulu (A–E), lalu pasang tingkat keyakinan.</span></div>' : ''}</div>
      <aside class="card sess-side"><h3>Aturan poin</h3><ul class="tips"><li>Benar: poin bertambah sebesar yang kamu pasang.</li><li>Salah: poin berkurang sebesar yang kamu pasang.</li><li>TKP: skor 5 menang penuh, skor 4 menang setengah, skor 3 seri, skor 1–2 kalah.</li><li>Poin habis = permainan selesai.</li></ul></aside></div>
    </div>`;
  }

  /* ================= 4. ARENA ELIMINASI ================= */
  const RIVALS = ['Raka', 'Nadia', 'Bima', 'Sekar', 'Dion', 'Lala', 'Fikri', 'Ayu', 'Tegar', 'Wulan'];
  const LVR = { Santai: [0.35, 0.55], Sedang: [0.5, 0.7], Sengit: [0.65, 0.85] };
  const qTime = (q) => (q.s === 'TIU' ? 50 : 30);
  function startElim() {
    const [lo, hi] = LVR[cfg.lvl];
    const players = [{ name: 'Kamu', you: true, total: 0, alive: true }].concat(A().shuffle(RIVALS).slice(0, 5).map((n) => ({ name: n, skill: rnd(lo, hi), total: 0, alive: true })));
    G = { mode: 'elim', qs: questions(cfg.elim, 5), r: 0, players, phase: 'q', pick: null, t0: 0, out: null, correct: 0 };
    elimRound();
  }
  function elimRound() {
    const q = G.qs[G.r], T = qTime(q);
    G.phase = 'q'; G.pick = null; G.out = null; G.t0 = Date.now();
    G.players.forEach((p) => { p.last = null; if (!p.you && p.alive) p.plan = { at: rnd(0.25, 0.95) * T, ok: Math.random() < p.skill, sc: Math.random() < p.skill ? (Math.random() < 0.6 ? 5 : 4) : pick([1, 2, 3]) }; });
    draw(); window.scrollTo(0, 0);
    startTick(() => {
      if (G.mode !== 'elim' || G.phase !== 'q') return;
      const el = (Date.now() - G.t0) / 1000, left = T - el;
      const bar = root.querySelector('.ar-timer span'), num = root.querySelector('.el-sec'); if (bar) bar.style.width = `${Math.max(0, left / T) * 100}%`; if (num) num.textContent = Math.max(0, Math.ceil(left));
      G.players.forEach((p) => { if (!p.you && p.alive && p.plan && el >= p.plan.at) { const tag = root.querySelector(`[data-pl="${p.name}"]`); if (tag && !tag.classList.contains('ans')) tag.classList.add('ans'); } });
      if (left <= 0) elimAnswer(null);
    });
  }
  function elimAnswer(i) {
    if (G.phase !== 'q') return;
    stopTick();
    const q = G.qs[G.r], T = qTime(q), el = Math.min(T, (Date.now() - G.t0) / 1000);
    G.pick = i; G.phase = 'reveal';
    const pts = (good, t, sc) => (q.s === 'TKP' ? sc * 20 + (sc >= 4 ? Math.round((1 - t / T) * 40) : 0) : good ? 100 + Math.round((1 - t / T) * 50) : 0);
    G.players.forEach((p) => {
      if (!p.alive) return;
      if (p.you) { const good = i != null && ok(q, i), sc = i != null ? tkpSc(q, i) : 0; p.last = { ok: good, pts: i == null ? 0 : pts(good, el, sc), t: el }; if (good) G.correct++; }
      else p.last = { ok: q.s === 'TKP' ? p.plan.sc >= 4 : p.plan.ok, pts: pts(p.plan.ok, p.plan.at, p.plan.sc), t: p.plan.at };
      p.total += p.last.pts;
    });
    if (window.SFX) ((i != null && ok(q, i)) ? SFX.ok : SFX.bad)();
    A().track(q, i); A().save(); draw();
  }
  function elimCut() {
    const alive = G.players.filter((p) => p.alive);
    const min = Math.min(...alive.map((p) => p.total)), low = alive.filter((p) => p.total === min);
    const out = low.length === 1 ? low[0] : low.sort((a, b) => (b.last ? b.last.t : 99) - (a.last ? a.last.t : 99))[0];
    out.alive = false; out.outR = G.r + 1; G.out = out; G.phase = 'cut'; if (window.SFX) SFX.cut(); draw();
    const bn = root.querySelector('.el-banner'); if (bn) bn.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }
  function elimNext() {
    const you = G.players[0], alive = G.players.filter((p) => p.alive);
    if (!you.alive || alive.length === 1) {
      const place = you.alive ? 1 : 7 - you.outR; // tersingkir di babak 1 = peringkat 6, babak 5 = peringkat 2
      const xp = (place === 1 ? 120 : place === 2 ? 80 : place === 3 ? 60 : 30) + G.correct * 10;
      return finish('elim', place === 1 ? 6 : 7 - place, xp, { win: place === 1, badges: place === 1 ? ['juara'] : [], title: place === 1 ? 'Kamu juara Arena!' : `Tersingkir di peringkat ${place}`, sub: `${G.correct} jawaban benar dari ${G.r + 1} babak · rival ${cfg.lvl.toLowerCase()}.`, body: `<h3>Klasemen akhir</h3><ol class="el-final">${G.players.slice().sort((a, b) => (b.alive - a.alive) || ((b.outR || 0) - (a.outR || 0)) || (b.total - a.total)).map((p) => `<li class="${p.you ? 'you' : ''}"><b>${A().esc(p.name)}</b><span>${p.total} poin</span></li>`).join('')}</ol>` });
    }
    G.r++; elimRound();
  }
  function viewElim() {
    const q = G.qs[G.r], T = qTime(q), alive = G.players.filter((p) => p.alive);
    const sorted = G.players.slice().sort((a, b) => (b.alive - a.alive) || (b.total - a.total));
    const danger = G.phase !== 'q' ? [] : alive.slice().sort((a, b) => a.total - b.total).slice(0, 2).map((p) => p.name);
    const board = `<ol class="el-board">${sorted.map((p) => `<li class="${p.you ? 'you ' : ''}${p.alive ? '' : 'out '}${G.out === p ? 'cut ' : ''}${danger.includes(p.name) && G.r > 0 ? 'danger' : ''}" data-pl="${A().esc(p.name)}"><span class="el-av" style="--h:${(p.name.charCodeAt(0) * 37) % 360}">${p.name[0]}</span><b>${A().esc(p.name)}</b>
      <span class="el-st">${!p.alive ? (G.out === p ? 'TERSINGKIR' : 'tersingkir') : G.phase === 'q' ? (p.you ? (G.pick != null ? 'menjawab' : 'berpikir…') : '<i class="el-dot"></i>') : p.last ? `${p.last.ok ? '✓' : '✗'} +${p.last.pts}` : ''}</span><span class="el-tot">${p.total}</span></li>`).join('')}</ol>`;
    return `<div class="wrap ar-game g-elim">${hud(`Babak ${G.r + 1} dari 5 · ${alive.length} peserta tersisa`, G.phase === 'q' ? `<span class="ar-stat el-clock"><b class="el-sec">${T}</b> detik</span>` : '')}
      ${G.phase === 'q' ? `<div class="ar-timer"><span style="width:100%"></span></div>` : ''}
      <div class="sess-grid"><div>
        ${G.phase === 'cut' ? `<div class="el-banner${G.out.you ? ' you' : ''}"><b>${G.out.you ? 'Kamu tersingkir!' : `${A().esc(G.out.name)} tersingkir!`}</b><span>${G.out.you ? 'Skor totalmu paling rendah di babak ini.' : 'Skor total terendah di babak ini.'}</span></div>` : ''}
        <article class="qcard">${A().qBody(q, G.r + 1, 5)}${A().optsHTML(q, G.pick, G.phase === 'q' ? 'answer' : 'reveal')}${G.phase !== 'q' ? A().feedbackHTML(q, G.pick) : ''}</article>
        <div class="sess-foot">${G.phase === 'q' ? '<span class="hint">Jawab benar dan cepat: makin cepat, makin besar bonusnya.</span>' : G.phase === 'reveal' ? '<button class="btn" data-ar="el-cut" id="ar-next">Lihat siapa yang tersingkir</button>' : `<button class="btn" data-ar="el-next" id="ar-next">${!G.players[0].alive || alive.length === 1 ? 'Lihat hasil akhir' : 'Lanjut ke babak berikutnya'}</button>`}</div>
      </div><aside class="card sess-side"><h3>Klasemen</h3>${board}<p class="small muted">Setiap akhir babak, peserta dengan skor total terendah tersingkir.</p></aside></div>
    </div>`;
  }

  /* ================= 5. TANGGA TKP ================= */
  function startTangga() { G = { mode: 'tangga', qs: A().draw('TKP', '', 5), i: 0, order: [], checked: false, score: 0, perfect: 0 }; draw(); }
  function tgRank(i) {
    if (G.checked) return;
    const k = G.order.indexOf(i);
    if (k >= 0) G.order.splice(k); else if (G.order.length < 5) G.order.push(i);
    draw();
  }
  function tgCheck() {
    if (G.order.length < 5) return;
    const q = G.qs[G.i], diff = G.order.reduce((s, oi, r) => s + Math.abs(r + 1 - (6 - q.o[oi].sc)), 0);
    G.pts = Math.max(0, 100 - diff * 10); G.score += G.pts; if (diff === 0) G.perfect++;
    G.checked = true; if (window.SFX) (G.pts >= 80 ? SFX.ok : SFX.bad)(); A().track(q, G.order[0]); A().save(); draw();
  }
  function tgNext() {
    if (G.i + 1 >= G.qs.length) return finish('tangga', G.score, G.score / 10, { badges: G.perfect ? ['tangga'] : [], title: G.perfect >= 3 ? 'Penyusun tangga ulung!' : 'Tangga selesai!', sub: `${G.score} dari 500 poin · ${G.perfect} urutan persis benar.` });
    G.i++; G.order = []; G.checked = false; draw(); window.scrollTo(0, 0);
  }
  function viewTangga() {
    const q = G.qs[G.i];
    const items = q.o.map((o, i) => {
      const r = G.order.indexOf(i), tr = 6 - o.sc;
      return `<button class="tg-opt${r >= 0 ? ' set' : ''}${G.checked ? (r + 1 === tr ? ' ok' : ' off') : ''}" data-ar="tg" data-i="${i}" ${G.checked ? 'disabled' : ''}><span class="tg-r">${r >= 0 ? r + 1 : '–'}</span><span class="opt-t">${A().md(o.t)}</span>${G.checked ? `<span class="tg-true">skor ${o.sc} · urutan ${tr}</span>` : ''}</button>`;
    }).join('');
    return `<div class="wrap ar-game g-tangga">${hud(`Soal ${G.i + 1} dari ${G.qs.length}`, `<span class="ar-stat"><b>${G.score}</b> poin</span>`)}
      <div class="sess-grid"><div><article class="qcard">${A().qBody(q, G.i + 1, G.qs.length)}
        <p class="tg-help">${G.checked ? `Hasil urutanmu: <b>${G.pts} poin</b>${G.pts === 100 ? ' — persis benar!' : ''}` : 'Ketuk pilihan berurutan dari yang <b>terbaik (1)</b> sampai yang <b>terburuk (5)</b>. Ketuk lagi untuk membatalkan.'}</p>
        <div class="tg-list">${items}</div>${G.checked ? A().feedbackHTML(q, G.order[0]) : ''}</article>
        <div class="sess-foot">${G.checked ? `<button class="btn" data-ar="tg-next" id="ar-next">${G.i + 1 >= G.qs.length ? 'Lihat hasil' : 'Soal berikutnya'}</button>` : `<button class="btn" data-ar="tg-check" ${G.order.length < 5 ? 'disabled' : ''}>Periksa urutan</button><button class="btn btn-ghost" data-ar="tg-reset">Ulangi urutan</button>`}</div></div>
      <aside class="card sess-side"><h3>Cara menilai</h3><ul class="tips"><li>Skor 5: tuntas, segera, sesuai aturan dan wewenang.</li><li>Skor 4: benar, tetapi kurang tuntas atau kurang inisiatif.</li><li>Skor 3: netral atau sekadar prosedural.</li><li>Skor 2: pasif atau melempar tanggung jawab.</li><li>Skor 1: merugikan, melanggar aturan, atau emosional.</li></ul><p class="small muted">Setiap posisi yang meleset 1 tingkat mengurangi 10 poin.</p></aside></div>
    </div>`;
  }

  /* ================= 6. KILAT 60 ================= */
  const KL_T = 60;
  function klNew() { return A().prep(window.GEN.make(pick(['Berhitung', 'Berhitung', 'Deret Angka'])), 'TIU'); }
  function startKilat() { G = { mode: 'kilat', q: klNew(), t0: Date.now(), pen: 0, score: 0, combo: 0, right: 0, n: 0, wrong: [], flash: null }; draw(); startTick(klTick); }
  const klLeft = () => KL_T - (Date.now() - G.t0) / 1000 - G.pen;
  function klTick() { if (G.mode !== 'kilat') return; const l = klLeft(), el = root.querySelector('.kl-sec'), bar = root.querySelector('.ar-timer span'); if (el) el.textContent = Math.max(0, Math.ceil(l)); if (bar) bar.style.width = `${Math.max(0, l / KL_T) * 100}%`; if (l <= 0) klEnd(); }
  function klAnswer(i) {
    if (G.flash) return;
    const q = G.q, good = ok(q, i); G.n++;
    if (good) { G.combo = Math.min(5, G.combo + 1); G.score += 10 * G.combo; G.right++; } else { G.combo = 0; G.pen += 3; G.wrong.push({ q, i }); }
    A().track(q, i); G.flash = good ? 'ok' : 'bad'; if (window.SFX) (good ? SFX.ok : SFX.bad)(); draw();
    setTimeout(() => { if (!G || G.mode !== 'kilat') return; G.flash = null; G.q = klNew(); draw(); }, good ? 350 : 700);
  }
  function klEnd() {
    if (G.mode !== 'kilat') return;
    stopTick(); A().save();
    finish('kilat', G.score, G.score / 5, { badges: G.right >= 15 ? ['kilat'] : [], title: `${G.score} poin dalam 60 detik`, sub: `${G.right} benar dari ${G.n} soal${G.n ? ` (${Math.round((G.right / G.n) * 100)}%)` : ''}.`, body: G.wrong.length ? `<h3>Soal yang salah</h3><div class="revlist">${G.wrong.slice(0, 8).map((w, k) => `<details class="rev"><summary><span class="dot bad">${k + 1}</span><span class="rev-q">${A().esc(w.q.q.replace(/\*\*/g, '').split('\n').filter(Boolean).pop())}</span></summary><div class="rev-body">${A().qBody(w.q, k + 1, 0)}${A().optsHTML(w.q, w.i, 'reveal')}${A().feedbackHTML(w.q, w.i)}</div></details>`).join('')}</div>` : '' });
  }
  function viewKilat() {
    const l = klLeft();
    return `<div class="wrap ar-game g-kilat">${hud('Kilat 60', `<span class="ar-stat kl-big"><b class="kl-sec">${Math.max(0, Math.ceil(l))}</b> detik</span><span class="ar-stat"><b>${G.score}</b> poin</span><span class="ar-combo${G.combo >= 2 ? ' on' : ''}">×${Math.max(1, G.combo)}</span>`)}
      <div class="ar-timer"><span style="width:${Math.max(0, l / KL_T) * 100}%"></span></div>
      <article class="qcard kl-card${G.flash ? ' fl-' + G.flash : ''}">${A().qBody(G.q, G.n + 1, 0)}${A().optsHTML(G.q, null, G.flash ? 'reveal' : 'answer')}</article>
      <p class="hint">Tekan A–E untuk menjawab secepat mungkin. Jawaban salah memotong 3 detik.</p></div>`;
  }

  /* ================= kerangka tampilan ================= */
  const sfxBtn = () => (window.SFX ? `<button class="sfx-b" data-ao="sfx" aria-pressed="${window.SFX.on}" title="${window.SFX.on ? 'Matikan suara' : 'Nyalakan suara'}">${window.SFX.on ? '🔊' : '🔇'}</button>` : '');
  function hud(title, right) { return `<div class="ar-hud"><button class="btn btn-ghost btn-s" data-ar="quit">Keluar</button><span class="ar-title">${title}</span><span class="ar-hud-r">${right}${sfxBtn()}</span></div>`; }
  function viewEnd() {
    const p = P(), lv = level(p.xp), g = GAMES.find((x) => x.id === G.from) || { t: { online: 'Arena Online', daily: 'Tantangan Harian' }[G.from] || 'Arena' };
    return `<div class="wrap ar-game ar-end g-${G.from}"><div class="page-h"><h1>${A().esc(G.title || 'Selesai!')}</h1><p class="sub">${A().esc(G.sub || '')}</p></div>
      <div class="ar-end-top"><div class="ar-xpgain"><b>+${G.xp}</b><span>XP</span></div>
        <div><p>${G.from === 'online' ? '' : G.from === 'elim' ? `Peringkat terbaikmu di Arena Eliminasi: ${7 - p.best.elim}` : G.isBest ? `<b>Rekor baru!</b> ${G.prevBest ? `(sebelumnya ${G.prevBest})` : ''}` : `Rekor ${g.t}: ${p.best[G.from]}`}</p>
        <p>${G.up ? `<b>Naik level!</b> Sekarang kamu <b>${LV_T[lv]}</b> (level ${lv + 1}).` : `Level ${lv + 1} · ${LV_T[lv]} · ${p.xp} XP`}</p>
        ${G.got.length ? `<p class="ar-newb">${G.got.map((id) => `<span>★ ${BADGES.find((b) => b.id === id).t}</span>`).join('')}</p>` : ''}</div></div>
      <div class="row" style="margin:var(--sp2) 0">${STARTS[G.from] ? `<button class="btn" data-ar="start" data-g="${G.from}" id="ar-next">Main lagi</button>` : ''}<button class="btn btn-ghost" data-ar="lobby">Kembali ke Arena</button></div>
      ${G.body}</div>`;
  }
  const viewExt = () => window.ARENA_ONLINE.view(G);
  const VIEWS = { bohong: viewBohong, kembar: viewKembar, yakin: viewYakin, elim: viewElim, tangga: viewTangga, kilat: viewKilat, end: viewEnd, online: viewExt, daily: viewExt };
  function draw() {
    if (!root) return;
    root.innerHTML = G ? VIEWS[G.mode]() : lobby();
    const nb = root.querySelector('#ar-next'); if (nb && G && G.mode !== 'kilat') nb.focus({ preventScroll: true });
  }
  const STARTS = { bohong: startBohong, kembar: startKembar, yakin: startYakin, elim: startElim, tangga: startTangga, kilat: startKilat };

  /* ================= interaksi ================= */
  async function quit() {
    if (G && G.mode !== 'end' && !(await A().ask('Keluar dari permainan?', G.mode === 'online' && G.net ? 'Kamu akan meninggalkan pertandingan online. Hasilnya tidak disimpan.' : 'Skor permainan ini tidak akan disimpan.', 'Keluar', 'Lanjut main'))) return;
    if (G && (G.mode === 'online' || G.mode === 'daily') && window.ARENA_ONLINE) window.ARENA_ONLINE.abort();
    stopTick(); G = null; draw(); window.scrollTo(0, 0); if (window.ARENA_ONLINE) window.ARENA_ONLINE.enter();
  }
  document.addEventListener('click', (e) => {
    if (!root || !root.contains(e.target)) return;
    const opt = e.target.closest('[data-opt]');
    if (opt && !opt.disabled && G) {
      const i = +opt.dataset.opt;
      if (G.mode === 'yakin' && G.phase !== 'reveal') { G.pick = i; G.phase = 'stake'; draw(); }
      else if (G.mode === 'elim') elimAnswer(i);
      else if (G.mode === 'kilat') klAnswer(i);
      return;
    }
    const el = e.target.closest('[data-ar]'); if (!el) return;
    const a = el.dataset.ar;
    if (a === 'cfg') { cfg[el.dataset.k] = el.dataset.v; draw(); return; }
    if (a === 'start') { STARTS[el.dataset.g](); window.scrollTo(0, 0); return; }
    if (a === 'lobby') { G = null; draw(); window.scrollTo(0, 0); if (window.ARENA_ONLINE) window.ARENA_ONLINE.enter(); return; }
    if (a === 'quit') { quit(); return; }
    if (a === 'bb') bbAnswer(el.dataset.v === '1');
    if (a === 'bb-next') bbNext();
    if (a === 'kb') kbFlip(+el.dataset.i);
    if (a === 'yk') ykStake(el.dataset.v);
    if (a === 'yk-next') ykNext();
    if (a === 'el-cut') elimCut();
    if (a === 'el-next') elimNext();
    if (a === 'tg') tgRank(+el.dataset.i);
    if (a === 'tg-check') tgCheck();
    if (a === 'tg-reset') { G.order = []; draw(); }
    if (a === 'tg-next') tgNext();
  });
  document.addEventListener('keydown', (e) => {
    if (!root || root.hidden || !G || e.ctrlKey || e.metaKey || e.altKey || document.querySelector('#dlg[open]') || /input|textarea|select/i.test(e.target.tagName)) return;
    const k = e.key.toLowerCase(), idx = 'abcde'.indexOf(k);
    if ((G.mode === 'online' || G.mode === 'daily') && window.ARENA_ONLINE) { window.ARENA_ONLINE.onKey(e, idx, k); return; }
    if (G.mode === 'bohong') {
      if (!G.ans && (k === 'arrowleft' || k === 'b')) { e.preventDefault(); bbAnswer(true); }
      else if (!G.ans && (k === 'arrowright' || k === 'h')) { e.preventDefault(); bbAnswer(false); }
      else if (G.ans && k === 'enter' && e.target.tagName !== 'BUTTON') { e.preventDefault(); bbNext(); }
    } else if (G.mode === 'kilat' && idx >= 0 && idx < G.q.o.length) { e.preventDefault(); klAnswer(idx); }
    else if (G.mode === 'elim' && G.phase === 'q' && idx >= 0 && idx < G.qs[G.r].o.length) { e.preventDefault(); elimAnswer(idx); }
    else if (G.mode === 'yakin' && G.phase !== 'reveal' && idx >= 0 && idx < G.qs[G.i].o.length) { e.preventDefault(); G.pick = idx; G.phase = 'stake'; draw(); }
    else if (G.mode === 'yakin' && G.phase === 'stake' && '123'.includes(k)) { e.preventDefault(); ykStake(CONF[+k - 1].k); }
  });

  window.ARENA = {
    render(el) { root = el; draw(); if (!G && window.ARENA_ONLINE) window.ARENA_ONLINE.enter(); },
    leave() { if (window.ARENA_ONLINE) window.ARENA_ONLINE.exit(); stopTick(); if (G && G.mode !== 'end') G = null; },
    // dipakai arena-online.js
    _: {
      get G() { return G; }, setG(v) { stopTick(); G = v; }, get root() { return root; },
      draw, finish, hud, questions, startTick, stopTick,
    },
  };
})();
