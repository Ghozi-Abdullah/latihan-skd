/* =====================================================================
   ARENA ONLINE: tanding langsung antarpengguna (Supabase Realtime),
   bot pengisi, rating, Tantangan Harian, dan efek suara.
   Soal tiap pertandingan dibuat dari "seed" yang sama di semua
   perangkat, jadi yang dikirim lewat jaringan hanya angka seed,
   jawaban, dan skor.
   ===================================================================== */
(function () {
  const A = () => window.APP, CL = () => window.CLOUD, AR = () => window.ARENA._;
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const rnd = (a, b) => a + Math.random() * (b - a);
  const ROUNDS = 7, MAXP = 4;
  const qTime = (q) => (q.s === 'TIU' ? 45 : 30);

  /* ---------------- efek suara (Web Audio, tanpa file) ---------------- */
  let ac = null;
  const sfxOn = () => { try { return localStorage.getItem('skd-sfx') !== '0'; } catch (e) { return true; } };
  function tone(seq) {
    if (!sfxOn()) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      let t = ac.currentTime;
      seq.forEach(([f, d, type = 'sine', v = 0.12]) => {
        const o = ac.createOscillator(), g = ac.createGain();
        o.type = type; o.frequency.value = f; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + d);
        o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + d); t += d * 0.85;
      });
    } catch (e) { /* abaikan */ }
  }
  window.SFX = {
    ok: () => tone([[660, 0.09], [990, 0.16]]),
    bad: () => tone([[220, 0.22, 'square', 0.06]]),
    tick: () => tone([[880, 0.05, 'sine', 0.05]]),
    flip: () => tone([[520, 0.05, 'triangle', 0.06]]),
    cut: () => tone([[392, 0.12, 'sawtooth', 0.05], [262, 0.28, 'sawtooth', 0.05]]),
    win: () => tone([[523, 0.12], [659, 0.12], [784, 0.12], [1047, 0.32]]),
    get on() { return sfxOn(); },
    toggle() { try { localStorage.setItem('skd-sfx', sfxOn() ? '0' : '1'); } catch (e) { /* abaikan */ } return sfxOn(); },
  };

  /* ---------------- seed ---------------- */
  function mulberry(a) { return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function withSeed(seed, fn) { const orig = Math.random; Math.random = mulberry(seed); try { return fn(); } finally { Math.random = orig; } }
  const hash = (s) => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const seededQs = (seed, sub, n) => A().withBuiltin(() => withSeed(seed, () => AR().questions(sub, n)));
  // Versi bank soal: pemain hanya dipasangkan bila soal yang dihasilkan pasti sama.
  const VER = () => { const B = window.BANK; return `v7-${A().withBuiltin(() => [B.TWK, B.TIU, B.TKP].map((x) => x.filter((q) => !q.custom).length).join('.'))}-${window.GEN.subs.length}`; };
  const today = () => { try { return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta' }).format(new Date()); } catch (e) { return new Date().toISOString().slice(0, 10); } };

  /* ---------------- profil online di progres ---------------- */
  const OP = () => { const S = A().S; S.arena = S.arena || {}; const o = (S.arena.online = S.arena.online || {}); o.rating = o.rating || 1000; o.wins = o.wins || 0; o.matches = o.matches || 0; return o; };
  const me = () => { const C = CL(); return C && C.user ? { uid: C.user.id, name: C.profile ? C.profile.display_name || C.profile.username : 'Kamu' } : { uid: 'me', name: 'Kamu' }; };
  const BOTS = ['Raka', 'Nadia', 'Bima', 'Sekar', 'Dion', 'Lala', 'Fikri', 'Ayu', 'Tegar', 'Wulan'];
  const BOT_LV = { Santai: [0.4, 0.55, 900], Sedang: [0.55, 0.7, 1050], Sengit: [0.7, 0.85, 1250] };

  /* =====================================================================
     LOBI ONLINE (presence)
     ===================================================================== */
  const LB = { ch: null, members: [], st: 'idle', since: 0, sub: 'Campur', fill: true, lvl: 'Sedang', joining: false, searchT: 0, waitStart: 0, invited: null, challengeOut: null };
  const canOnline = () => { const C = CL(); return !!(C && C.enabled && C.user && C.profile); };
  async function joinLobby() {
    if (!canOnline() || LB.ch || LB.joining) return;
    LB.joining = true;
    try {
      const ch = CL().channel('skd-arena-lobby');
      ch.onPresence((list) => { LB.members = list; paintLobby(); });
      ch.on('undang', onInvite).on('tantang', onChallenge).on('terima', onAccept).on('tolak', onDecline);
      await ch.subscribe();
      LB.ch = ch; await trackMe();
    } catch (e) { LB.ch = null; LB.err = e.message; }
    LB.joining = false; paintLobby();
  }
  function leaveLobby() { stopSearch(); if (LB.ch) { LB.ch.leave(); LB.ch = null; } LB.members = []; }
  async function trackMe() {
    if (!LB.ch) return;
    const m = me();
    await LB.ch.track({ uid: m.uid, name: m.name, rating: OP().rating, st: LB.st, sub: LB.sub, since: LB.since, v: VER() });
  }
  const others = () => LB.members.filter((x) => x.uid && x.uid !== me().uid);
  const order = (a, b) => (a.since - b.since) || (a.uid < b.uid ? -1 : 1);
  function startSearch() {
    if (!LB.ch) return;
    LB.st = 'cari'; LB.since = Date.now(); LB.waitStart = Date.now(); trackMe();
    clearInterval(LB.searchT); LB.searchT = setInterval(searchTick, 1000); paintLobby();
  }
  function stopSearch() { clearInterval(LB.searchT); LB.searchT = 0; if (LB.st === 'cari') { LB.st = 'idle'; trackMe(); } }
  function searchTick() {
    if (LB.st !== 'cari') return stopSearch();
    const v = VER(), mine = { uid: me().uid, since: LB.since };
    const pool = LB.members.filter((x) => x.st === 'cari' && x.v === v && x.sub === LB.sub).concat(LB.members.some((x) => x.uid === mine.uid) ? [] : [mine]).sort(order);
    const s = Math.round((Date.now() - LB.waitStart) / 1000), el = $('#ao-wait'); if (el) el.textContent = `${s} detik`;
    if (pool.length >= 2 && pool[0].uid === mine.uid) {
      const to = pool.slice(1, MAXP).map((x) => x.uid), room = 'r' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), seed = (Math.random() * 2 ** 31) | 0;
      LB.ch.send('undang', { room, host: mine.uid, to, seed, sub: LB.sub, fill: LB.fill, lvl: LB.lvl });
      stopSearch(); LB.st = 'main'; trackMe();
      hostRoom({ room, seed, sub: LB.sub, fill: LB.fill, lvl: LB.lvl, expect: to });
    } else if (s === 25) paintLobby();
  }
  function onInvite(p) {
    if (!p || !p.to || !p.to.includes(me().uid) || LB.st !== 'cari') return;
    stopSearch(); LB.st = 'main'; trackMe();
    joinRoom(p);
  }
  function challenge(uid) {
    const t = LB.members.find((x) => x.uid === uid); if (!t || !LB.ch) return;
    const room = 'r' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), seed = (Math.random() * 2 ** 31) | 0;
    LB.challengeOut = { room, seed, to: uid, name: t.name, sub: LB.sub, at: Date.now() };
    LB.ch.send('tantang', { room, seed, from: me().uid, name: me().name, to: uid, sub: LB.sub, v: VER() });
    A().toast(`Tantangan dikirim ke ${t.name}. Menunggu jawaban…`);
    setTimeout(() => { if (LB.challengeOut && LB.challengeOut.room === room) { LB.challengeOut = null; A().toast(`${t.name} belum menjawab tantangan.`); paintLobby(); } }, 30000);
    paintLobby();
  }
  async function onChallenge(p) {
    if (!p || p.to !== me().uid || AR().G) return;
    if (p.v !== VER()) { LB.ch.send('tolak', { room: p.room, to: p.from, why: 'versi' }); return; }
    if (window.SFX) SFX.tick();
    const yes = await A().ask('Ada tantangan!', `<b>${esc(p.name)}</b> menantangmu tanding ${ROUNDS} soal (${esc(p.sub)}). Terima?`, 'Terima tantangan', 'Tolak');
    if (!LB.ch) return;
    if (!yes || AR().G) { LB.ch.send('tolak', { room: p.room, to: p.from }); return; }
    LB.ch.send('terima', { room: p.room, to: p.from, from: me().uid });
    stopSearch(); LB.st = 'main'; trackMe();
    joinRoom({ room: p.room, host: p.from, seed: p.seed, sub: p.sub });
  }
  function onAccept(p) {
    const c = LB.challengeOut; if (!p || !c || p.room !== c.room || p.to !== me().uid) return;
    LB.challengeOut = null; stopSearch(); LB.st = 'main'; trackMe();
    hostRoom({ room: c.room, seed: c.seed, sub: c.sub, fill: false, lvl: LB.lvl, expect: [p.from] });
  }
  function onDecline(p) {
    const c = LB.challengeOut; if (!p || !c || p.room !== c.room || p.to !== me().uid) return;
    LB.challengeOut = null; A().toast(p.why === 'versi' ? `${c.name} memakai versi situs yang berbeda. Minta ia memuat ulang halaman.` : `${c.name} menolak tantangan.`); paintLobby();
  }

  /* =====================================================================
     PERTANDINGAN
     ===================================================================== */
  // net: saluran room (null untuk melawan bot saja)
  function newMatch({ id, seed, sub, players, hostUid, net }) {
    const G = { mode: 'online', id, seed, sub, rounds: ROUNDS, qs: seededQs(seed, sub, ROUNDS), players, host: hostUid, net, i: -1, phase: 'wait', ans: {}, t0: 0, res: [], saved: false, timers: [] };
    return G;
  }
  const isHost = (G) => G.host === me().uid;
  const humans = (G) => G.players.filter((p) => !p.bot);
  function later(G, ms, fn) { const t = setTimeout(() => { if (AR().G === G) fn(); }, ms); G.timers.push(t); }
  function clearTimers(G) { G.timers.forEach(clearTimeout); G.timers = []; }
  function emit(G, ev, payload) { handle(G, ev, payload); if (G.net) G.net.send(ev, payload); }
  function handle(G, ev, p) {
    if (AR().G !== G) return;
    if (ev === 'soal') {
      if (p.i <= G.i) return;
      G.i = p.i; G.phase = 'q'; G.ans = {}; G.t0 = Date.now(); G.myPick = null;
      AR().draw(); window.scrollTo(0, 0); tickRound(G);
      if (isHost(G)) planBots(G);
    } else if (ev === 'jawab') {
      if (p.i !== G.i || G.phase !== 'q' || G.ans[p.uid]) return;
      G.ans[p.uid] = { pick: p.pick, ms: p.ms };
      paintAnswered(G);
      if (isHost(G) && allAnswered(G)) later(G, 600, () => closeRound(G));
    } else if (ev === 'hasil') {
      if (p.i !== G.i || G.phase === 'reveal') return;
      G.phase = 'reveal';
      Object.entries(p.res).forEach(([uid, r]) => { const pl = G.players.find((x) => x.uid === uid); if (pl) { pl.total += r.pts; pl.correct += r.ok ? 1 : 0; pl.last = r; } });
      G.res[G.i] = p.res;
      const mine = p.res[me().uid]; if (window.SFX && mine) (mine.ok ? SFX.ok : SFX.bad)();
      if (G.myPick != null) A().track(G.qs[G.i], G.myPick); else A().track(G.qs[G.i], null);
      AR().draw();
      if (isHost(G)) later(G, 7000, () => nextRound(G));
    } else if (ev === 'akhir') { endMatch(G); }
    else if (ev === 'keluar') { const pl = G.players.find((x) => x.uid === p.uid); if (pl) { pl.gone = true; AR().draw(); } if (p.uid === G.host) migrateHost(G); else if (isHost(G) && G.phase === 'q' && allAnswered(G)) later(G, 300, () => closeRound(G)); }
  }
  function allAnswered(G) { return G.players.filter((p) => !p.gone).every((p) => G.ans[p.uid]); }
  function planBots(G) {
    const q = G.qs[G.i], T = qTime(q);
    G.players.filter((p) => p.bot).forEach((b) => {
      const at = rnd(0.2, 0.9) * T * 1000, good = Math.random() < b.skill;
      let pick;
      if (q.s === 'TKP') { const want = good ? (Math.random() < 0.6 ? 5 : 4) : [1, 2, 3][Math.floor(Math.random() * 3)]; pick = q.o.findIndex((o) => o.sc === want); }
      else { const okI = q.o.findIndex((o) => o.ok); pick = good ? okI : [0, 1, 2, 3, 4].filter((x) => x !== okI)[Math.floor(Math.random() * 4)]; }
      later(G, at, () => { if (G.phase === 'q' && G.i >= 0) emit(G, 'jawab', { uid: b.uid, i: G.i, pick, ms: Math.round(at) }); });
    });
  }
  function tickRound(G) {
    const q = G.qs[G.i], T = qTime(q), i = G.i;
    AR().startTick(() => {
      if (AR().G !== G || G.i !== i) return;
      const left = T - (Date.now() - G.t0) / 1000;
      const bar = $('.ao-game .ar-timer span'), num = $('.ao-sec'); if (bar) bar.style.width = `${Math.max(0, left / T) * 100}%`;
      if (num) { const n = Math.max(0, Math.ceil(left)); if (num.textContent !== String(n)) { num.textContent = n; if (n <= 5 && n > 0 && G.phase === 'q' && G.myPick == null && window.SFX) SFX.tick(); } }
      if (G.phase !== 'q') return;
      if (left <= 0 && G.myPick == null && !G.ans[me().uid]) answer(G, null);
      if (isHost(G) && left <= -1.5) closeRound(G);
    });
  }
  function answer(G, pick) {
    if (G.phase !== 'q' || G.ans[me().uid]) return;
    G.myPick = pick;
    emit(G, 'jawab', { uid: me().uid, i: G.i, pick, ms: Date.now() - G.t0 });
    AR().draw();
  }
  function points(q, pick, ms) {
    if (pick == null || !q.o[pick]) return { pts: 0, ok: false, pick };
    const f = Math.max(0, 1 - ms / (qTime(q) * 1000));
    if (q.s === 'TKP') { const sc = q.o[pick].sc; return { pts: sc * 20 + (sc >= 4 ? Math.round(30 * f) : 0), ok: sc >= 4, pick, sc }; }
    return q.o[pick].ok ? { pts: 100 + Math.round(50 * f), ok: true, pick } : { pts: 0, ok: false, pick };
  }
  function closeRound(G) {
    if (G.phase !== 'q' || !isHost(G)) return;
    const q = G.qs[G.i], res = {};
    G.players.forEach((p) => { const a = G.ans[p.uid]; res[p.uid] = Object.assign(points(q, a ? a.pick : null, a ? a.ms : 0), { ms: a ? a.ms : null }); });
    emit(G, 'hasil', { i: G.i, res });
  }
  function nextRound(G) {
    if (!isHost(G) || G.phase !== 'reveal') return;
    if (G.i + 1 >= G.rounds) emit(G, 'akhir', {}); else emit(G, 'soal', { i: G.i + 1 });
  }
  function migrateHost(G) {
    const next = humans(G).find((p) => !p.gone);
    if (!next) return;
    G.host = next.uid;
    if (isHost(G)) {
      A().toast('Tuan rumah terputus. Kamu sekarang memandu pertandingan.');
      if (G.phase === 'q') { planBots(G); later(G, 1500, () => { if (allAnswered(G)) closeRound(G); }); }
      else if (G.phase === 'reveal') later(G, 3000, () => nextRound(G));
      else if (G.phase === 'wait') emit(G, 'soal', { i: 0 });
    }
    AR().draw();
  }
  function rankOf(G) { return G.players.slice().sort((a, b) => b.total - a.total || b.correct - a.correct); }
  async function endMatch(G) {
    if (G.phase === 'end') return;
    G.phase = 'end'; clearTimers(G); AR().stopTick();
    const R = rankOf(G), my = G.players.find((p) => p.uid === me().uid), place = R.indexOf(my) + 1;
    const o = OP(), before = o.rating;
    let d = 0; const opp = G.players.filter((p) => p !== my);
    opp.forEach((x) => { const E = 1 / (1 + 10 ** (((x.rating || 1000) - before) / 400)); const xp = R.indexOf(x) + 1; const s = place < xp ? 1 : place === xp ? 0.5 : 0; d += (x.bot ? 10 : 32) * (s - E); });
    d = Math.round(d / Math.max(1, opp.length));
    o.rating = Math.max(100, before + d); o.matches++; if (place === 1) o.wins++;
    const humansN = humans(G).length, botOnly = humansN === 1;
    const xpGain = (place === 1 ? 80 : place === 2 ? 50 : 30) + my.correct * 8 + (botOnly ? 0 : 20);
    if (G.net) { setTimeout(() => G.net.leave(), 1500); }
    if (LB.ch) { LB.st = 'idle'; trackMe(); }
    if (canOnline() && !G.saved) { G.saved = true; CL().saveMatch({ match_id: G.id, mode: botOnly ? 'bot' : 'online', place, players: G.players.length, humans: humansN, score: my.total, correct: my.correct, rounds: G.rounds, rating_after: o.rating }).catch(() => {}); }
    if (window.SFX) (place === 1 ? SFX.win : SFX.cut)();
    AR().finish('online', Math.max(0, 7 - place), xpGain, {
      win: place === 1, badges: place === 1 && !botOnly ? ['juara'] : [],
      title: place === 1 ? (botOnly ? 'Menang melawan bot!' : 'Juara tanding online!') : `Peringkat ${place} dari ${G.players.length}`,
      sub: `${my.correct} dari ${G.rounds} soal benar · rating ${before} → ${o.rating} (${d >= 0 ? '+' : ''}${d})`,
      body: `<h3>Hasil akhir</h3><ol class="el-final">${R.map((p) => `<li class="${p === my ? 'you' : ''}"><b>${esc(p.name)}${p.bot ? ' <small>(bot)</small>' : ''}${p.gone ? ' <small>(keluar)</small>' : ''}</b><span>${p.total} poin · ${p.correct} benar</span></li>`).join('')}</ol>
        <h3>Ulas soal</h3><div class="revlist">${G.qs.map((q, i) => { const r = G.res[i] && G.res[i][my.uid]; const pk = r ? r.pick : null; return `<details class="rev"><summary><span class="dot ${r && r.ok ? 'ok' : 'bad'}">${i + 1}</span><span class="rev-q">${esc(q.q.replace(/\*\*/g, '').split('\n').filter(Boolean).pop())}</span><span class="small muted">+${r ? r.pts : 0}</span></summary><div class="rev-body">${A().qBody(q, i + 1, 0)}${A().optsHTML(q, pk, 'reveal')}${A().feedbackHTML(q, pk)}</div></details>`; }).join('')}</div>`,
    });
  }
  function abort() {
    const G = AR().G; if (!G || G.mode !== 'online') return;
    clearTimers(G);
    if (G.net) { try { G.net.send('keluar', { uid: me().uid }); } catch (e) { /* abaikan */ } setTimeout(() => G.net.leave(), 300); }
    if (LB.ch) { LB.st = 'idle'; trackMe(); }
  }

  /* ---------------- room: tuan rumah dan tamu ---------------- */
  function botPlayers(n, lvl, taken) {
    const [lo, hi, r] = BOT_LV[lvl] || BOT_LV.Sedang, names = A().shuffle(BOTS.filter((x) => !taken.includes(x)));
    return Array.from({ length: n }, (_, k) => ({ uid: 'bot-' + k, name: names[k], bot: true, skill: rnd(lo, hi), rating: Math.round(r + rnd(-60, 60)), total: 0, correct: 0 }));
  }
  function waitView(text, sub) { AR().setG({ mode: 'online', phase: 'gather', text, sub, players: [], qs: [], i: -1, timers: [] }); AR().draw(); }
  async function hostRoom({ room, seed, sub, fill, lvl, expect }) {
    waitView('Menyiapkan arena…', 'Menunggu lawan bergabung');
    const m = me(), net = CL().channel('skd-room-' + room);
    let present = [];
    net.onPresence((list) => { present = list; const G = AR().G; if (G && G.mode === 'online' && G.phase !== 'gather') { G.players.forEach((p) => { if (!p.bot && p.uid !== m.uid && !list.some((x) => x.uid === p.uid) && !p.gone && G.phase !== 'end') { p.gone = true; AR().draw(); if (isHost(G) && G.phase === 'q' && allAnswered(G)) later(G, 300, () => closeRound(G)); } }); } });
    net.on('jawab', (p) => { const G = AR().G; if (G && G.id === room) handle(G, 'jawab', p); }).on('keluar', (p) => { const G = AR().G; if (G && G.id === room) handle(G, 'keluar', p); });
    try { await net.subscribe(); await net.track({ uid: m.uid, name: m.name, rating: OP().rating }); } catch (e) { A().toast(e.message); AR().setG(null); AR().draw(); return; }
    const t0 = Date.now();
    const go = () => {
      const joined = present.filter((x) => x.uid !== m.uid && expect.includes(x.uid));
      if (joined.length < expect.length && Date.now() - t0 < 9000) return setTimeout(go, 400);
      if (!joined.length) { net.leave(); A().toast('Lawan tidak jadi bergabung. Coba cari lagi atau lawan bot.'); AR().setG(null); LB.st = 'idle'; trackMe(); AR().draw(); return; }
      const hs = [{ uid: m.uid, name: m.name, rating: OP().rating }].concat(joined.map((x) => ({ uid: x.uid, name: x.name, rating: x.rating || 1000 })));
      const players = hs.map((p) => Object.assign(p, { total: 0, correct: 0 })).concat(fill ? botPlayers(Math.max(0, MAXP - hs.length), lvl, hs.map((h) => h.name)) : []);
      const start = { id: room, seed, sub, players };
      net.send('mulai', start);
      const G = newMatch(Object.assign({}, start, { players: players.map((p) => Object.assign({}, p)), hostUid: m.uid, net }));
      AR().setG(G); later(G, 1200, () => emit(G, 'soal', { i: 0 }));
      AR().draw();
    };
    go();
  }
  async function joinRoom({ room, host, seed, sub }) {
    waitView('Bergabung ke arena…', 'Menunggu tuan rumah memulai');
    const m = me(), net = CL().channel('skd-room-' + room);
    let started = false;
    net.on('mulai', (s) => {
      if (started) return; started = true;
      const G = newMatch({ id: s.id, seed: s.seed, sub: s.sub, players: s.players.map((p) => Object.assign({}, p)), hostUid: host, net });
      AR().setG(G); AR().draw();
    });
    ['soal', 'jawab', 'hasil', 'akhir', 'keluar'].forEach((ev) => net.on(ev, (p) => { const G = AR().G; if (G && G.mode === 'online' && G.id === room) handle(G, ev, p); }));
    net.onPresence((list) => { const G = AR().G; if (G && G.mode === 'online' && G.id === room && G.phase !== 'end' && !list.some((x) => x.uid === G.host)) { const h = G.players.find((p) => p.uid === G.host); if (h && !h.gone) { h.gone = true; migrateHost(G); } } });
    try { await net.subscribe(); await net.track({ uid: m.uid, name: m.name, rating: OP().rating }); } catch (e) { A().toast(e.message); AR().setG(null); AR().draw(); return; }
    setTimeout(() => { if (!started) { net.leave(); A().toast('Gagal bergabung: pertandingan sudah dimulai atau dibatalkan.'); if (AR().G && AR().G.phase === 'gather') { AR().setG(null); LB.st = 'idle'; trackMe(); AR().draw(); } } }, 14000);
  }
  function startBot() {
    const m = me(), seed = (Math.random() * 2 ** 31) | 0, sub = LB.sub;
    const players = [{ uid: m.uid, name: m.name, rating: OP().rating, total: 0, correct: 0 }].concat(botPlayers(MAXP - 1, LB.lvl, []));
    const G = newMatch({ id: 'bot-' + Date.now().toString(36), seed, sub, players, hostUid: m.uid, net: null });
    stopSearch(); AR().setG(G); later(G, 300, () => emit(G, 'soal', { i: 0 })); AR().draw();
  }

  /* ---------------- tampilan pertandingan ---------------- */
  function paintAnswered(G) {
    G.players.forEach((p) => { const li = document.querySelector(`.ao-board [data-pl="${CSS.escape(p.uid)}"]`); if (li && G.ans[p.uid]) li.classList.add('ans'); });
  }
  function viewOnline(G) {
    const hud = AR().hud;
    if (G.phase === 'gather') return `<div class="wrap ar-game ao-game">${hud('Arena Online', '')}<section class="card ao-gather"><div class="ao-spin" aria-hidden="true"></div><h2>${esc(G.text)}</h2><p class="muted">${esc(G.sub)}</p></section></div>`;
    const q = G.qs[G.i], my = me().uid, R = rankOf(G);
    const board = `<ol class="el-board ao-board">${R.map((p) => { const r = G.phase === 'reveal' && G.res[G.i] ? G.res[G.i][p.uid] : null; return `<li class="${p.uid === my ? 'you ' : ''}${p.gone ? 'out ' : ''}${G.ans[p.uid] ? 'ans' : ''}" data-pl="${esc(p.uid)}"><span class="el-av" style="--h:${(p.name.charCodeAt(0) * 37) % 360}">${esc(p.name[0])}</span><b>${esc(p.name)}${p.bot ? ' <small class="muted">bot</small>' : ''}</b><span class="el-st">${p.gone ? 'keluar' : r ? `${r.ok ? '✓' : '✗'} +${r.pts}` : G.phase === 'q' ? '<i class="el-dot"></i>' : ''}</span><span class="el-tot">${p.total}</span></li>`; }).join('')}</ol>`;
    if (!q) return `<div class="wrap ar-game ao-game">${hud('Arena Online', '')}<div class="sess-grid"><section class="card ao-gather"><div class="ao-spin"></div><h2>Pertandingan dimulai…</h2></section><aside class="card sess-side"><h3>Peserta</h3>${board}</aside></div></div>`;
    const T = qTime(q), left = Math.max(0, Math.ceil(T - (Date.now() - G.t0) / 1000));
    const mode = G.phase === 'reveal' ? 'reveal' : G.myPick != null || G.ans[my] ? 'exam' : 'answer';
    return `<div class="wrap ar-game ao-game">${hud(`Soal ${G.i + 1} dari ${G.rounds} · ${G.net ? 'online' : 'lawan bot'}`, G.phase === 'q' ? `<span class="ar-stat el-clock"><b class="ao-sec">${left}</b> detik</span>` : '')}
      ${G.phase === 'q' ? '<div class="ar-timer"><span style="width:100%"></span></div>' : ''}
      <div class="sess-grid"><div><article class="qcard">${A().qBody(q, G.i + 1, G.rounds)}${A().optsHTML(q, G.myPick, mode)}${G.phase === 'reveal' ? A().feedbackHTML(q, G.myPick) : ''}</article>
        <div class="sess-foot">${G.phase === 'q' ? (G.myPick != null || G.ans[my] ? '<span class="hint">Jawaban terkunci. Menunggu pemain lain…</span>' : '<span class="hint">Jawab benar dan cepat: makin cepat, makin besar bonusnya.</span>') : `<span class="hint">${G.i + 1 >= G.rounds ? 'Menghitung hasil akhir…' : 'Soal berikutnya dimulai otomatis…'}</span>`}</div></div>
      <aside class="card sess-side"><h3>Klasemen</h3>${board}<p class="small muted">Benar = 100 poin + bonus cepat hingga 50. TKP: skor × 20, bonus cepat untuk skor 4–5.</p></aside></div></div>`;
  }

  /* =====================================================================
     TANTANGAN HARIAN
     ===================================================================== */
  const DN = 10;
  const DS = () => { const S = A().S; S.daily = S.daily || {}; return S.daily; };
  function startDaily() {
    const day = today(), first = !DS()[day];
    const qs = seededQs(hash('harian-' + day), 'Campur', DN);
    AR().setG({ mode: 'daily', day, first, qs, i: 0, pick: null, phase: 'q', t0: Date.now(), ms: 0, score: 0, correct: 0, log: [] });
    AR().draw(); window.scrollTo(0, 0);
  }
  function dailyPick(G, i) {
    if (G.phase !== 'q') return;
    const q = G.qs[G.i], ms = Date.now() - G.t0; G.ms += ms;
    const f = Math.max(0, 1 - ms / 40000);
    let pts = 0, good = false;
    if (q.s === 'TKP') { const sc = q.o[i].sc; good = sc >= 4; pts = sc * 20 + (good ? Math.round(30 * f) : 0); }
    else { good = !!q.o[i].ok; pts = good ? 100 + Math.round(50 * f) : 0; }
    G.pick = i; G.phase = 'reveal'; G.score += pts; G.correct += good ? 1 : 0; G.log.push({ i, pts, good });
    if (window.SFX) (good ? SFX.ok : SFX.bad)();
    A().track(q, i); A().save(); AR().draw();
  }
  async function dailyNext(G) {
    if (G.i + 1 < G.qs.length) { G.i++; G.pick = null; G.phase = 'q'; G.t0 = Date.now(); AR().draw(); window.scrollTo(0, 0); return; }
    let board = '';
    if (G.first) {
      DS()[G.day] = { score: G.score, correct: G.correct, ms: G.ms };
      if (canOnline()) { try { await CL().submitDaily(G.score, G.correct, G.ms); } catch (e) { A().toast(e.message); } }
    }
    if (canOnline()) { try { const rows = await CL().dailyBoard(G.day); const mine = rows.findIndex((r) => r.user_id === me().uid); board = rows.length ? `<h3>Peringkat hari ini</h3><ol class="el-final">${rows.slice(0, 10).map((r) => `<li class="${r.user_id === me().uid ? 'you' : ''}"><b>${esc(r.display_name || r.username)}</b><span>${r.score} poin · ${r.correct}/10</span></li>`).join('')}</ol>${mine >= 10 ? `<p class="small">Posisimu: ke-${mine + 1}</p>` : ''}<p class="small"><a href="#peringkat">Lihat peringkat lengkap</a></p>` : ''; } catch (e) { /* abaikan */ } }
    else board = '<p class="small muted">Masuk dengan akun untuk ikut peringkat Tantangan Harian.</p>';
    const best = DS()[G.day];
    AR().finish('daily', G.score, G.score / 8, {
      title: G.first ? `${G.score} poin di Tantangan Harian` : `Latihan ulang: ${G.score} poin`,
      sub: `${G.correct} dari ${DN} benar dalam ${Math.round(G.ms / 1000)} detik.${G.first ? ' Skor ini tercatat untuk hari ini.' : ` Skor resmi hari ini tetap ${best.score} (percobaan pertama).`}`,
      body: board + `<h3>Ulas soal</h3><div class="revlist">${G.qs.map((q, k) => { const l = G.log[k]; return `<details class="rev"><summary><span class="dot ${l && l.good ? 'ok' : 'bad'}">${k + 1}</span><span class="rev-q">${esc(q.q.replace(/\*\*/g, '').split('\n').filter(Boolean).pop())}</span><span class="small muted">+${l ? l.pts : 0}</span></summary><div class="rev-body">${A().qBody(q, k + 1, 0)}${A().optsHTML(q, l ? l.i : null, 'reveal')}${A().feedbackHTML(q, l ? l.i : null)}</div></details>`; }).join('')}</div>`,
    });
  }
  function viewDaily(G) {
    const q = G.qs[G.i];
    return `<div class="wrap ar-game ao-daily-g">${AR().hud(`Tantangan Harian · soal ${G.i + 1} dari ${DN}`, `<span class="ar-stat"><b>${G.score}</b> poin</span>${G.first ? '' : '<span class="ar-combo">latihan ulang</span>'}`)}
      <div class="sess-grid"><div><article class="qcard">${A().qBody(q, G.i + 1, DN)}${A().optsHTML(q, G.pick, G.phase === 'reveal' ? 'reveal' : 'answer')}${G.phase === 'reveal' ? A().feedbackHTML(q, G.pick) : ''}</article>
      <div class="sess-foot">${G.phase === 'reveal' ? `<span class="yk-delta ${G.log[G.i].pts ? 'up' : 'down'}">+${G.log[G.i].pts} poin</span><button class="btn" data-ao="d-next" id="ar-next">${G.i + 1 < DN ? 'Soal berikutnya' : 'Lihat hasil'}</button>` : '<span class="hint">Waktu hanya dihitung saat soal tampil. Jawab benar dan cepat.</span>'}</div></div>
      <aside class="card sess-side"><h3>Aturan</h3><ul class="tips"><li>10 soal campuran: 3 TWK, 4 TIU, 3 TKP. Soalnya sama untuk semua orang hari ini.</li><li>Benar = 100 poin + bonus cepat hingga 50. TKP: skor × 20, bonus untuk skor 4–5.</li><li>Hanya percobaan pertama setiap hari yang masuk peringkat.</li><li>Soal baru setiap pukul 00.00 WIB.</li></ul></aside></div></div>`;
  }

  /* =====================================================================
     KARTU LOBI
     ===================================================================== */
  function lobbyHTML() {
    const C = CL(), enabled = C && C.enabled, logged = canOnline(), o = OP(), day = today(), d = DS()[day];
    const subs = ['Campur', 'TWK', 'TIU', 'TKP'];
    let online;
    if (!enabled) online = `<p>Tanding langsung melawan pengguna lain membutuhkan akun online. Pemilik situs bisa mengaktifkannya lewat Supabase (lihat README).</p><p class="small muted">Sementara itu, kamu bisa berlatih format tanding yang sama melawan bot.</p>`;
    else if (!logged) online = `<p>Masuk untuk melihat siapa yang sedang di Arena dan menantang mereka. Rating dan hasil tanding tersimpan di akunmu.</p><a class="btn btn-s" href="#masuk">Masuk atau daftar</a>`;
    else {
      const ot = others(), searching = LB.st === 'cari';
      online = `<div class="ao-ctl"><div class="ar-chips" role="group" aria-label="Materi tanding">${subs.map((s) => `<button class="chip" data-ao="sub" data-v="${s}" aria-pressed="${LB.sub === s}" ${searching ? 'disabled' : ''}>${s}</button>`).join('')}</div>
          <label class="chk small"><input type="checkbox" data-ao="fill" ${LB.fill ? 'checked' : ''} ${searching ? 'disabled' : ''}> Isi kursi kosong dengan bot (maks. ${MAXP} pemain)</label></div>
        ${LB.err ? `<p class="bad-t small">${esc(LB.err)}</p>` : ''}
        ${searching ? `<div class="ao-search"><div class="ao-spin sm" aria-hidden="true"></div><div><b>Mencari lawan… <span id="ao-wait">0 detik</span></b><p class="small muted">${Date.now() - LB.waitStart > 24000 ? 'Belum ada lawan yang sedang mencari. Kamu bisa menunggu atau langsung melawan bot.' : 'Pertandingan dimulai otomatis saat ada pemain lain yang juga mencari.'}</p></div><button class="btn btn-ghost btn-s" data-ao="cancel">Batal</button></div>` : ''}
        <div class="row">${searching ? '' : `<button class="btn" data-ao="search" ${LB.ch ? '' : 'disabled'}>Cari lawan</button>`}<button class="btn btn-ghost" data-ao="bot">Lawan bot sekarang</button></div>
        <h3 class="ao-h3">Sedang di Arena <span class="small muted">(${ot.length})</span></h3>
        ${ot.length ? `<ul class="ao-online">${ot.map((x) => `<li><span class="el-av" style="--h:${(x.name.charCodeAt(0) * 37) % 360}">${esc(x.name[0])}</span><span><b>${esc(x.name)}</b><small>rating ${x.rating || 1000} · ${x.st === 'main' ? 'sedang tanding' : x.st === 'cari' ? `mencari lawan (${esc(x.sub)})` : 'siap'}${x.v !== VER() ? ' · versi situs berbeda' : ''}</small></span>${x.st !== 'main' && x.v === VER() ? `<button class="btn btn-ghost btn-s" data-ao="challenge" data-v="${esc(x.uid)}" ${LB.challengeOut ? 'disabled' : ''}>Tantang</button>` : ''}</li>`).join('')}</ul>` : `<p class="small muted">${LB.ch ? 'Belum ada pengguna lain di Arena. Ajak teman membuka halaman Arena, lalu tekan "Cari lawan" bersamaan.' : 'Menyambung ke lobi…'}</p>`}`;
    }
    return `<div class="ao-top">
      <section class="card ao-card" id="ao-card"><div class="ao-head"><h2>Arena Online</h2>${logged ? `<span class="ao-rating">Rating <b>${o.rating}</b> · ${o.wins} menang / ${o.matches}</span>` : ''}</div>
        <p class="small muted">Tanding ${ROUNDS} soal: semua pemain mendapat soal yang sama di waktu yang sama. Benar dan cepat menang.</p>${online}
        ${!logged ? `<div class="row"><button class="btn btn-ghost btn-s" data-ao="bot">Lawan bot sekarang</button><span class="ar-chips">${subs.map((s) => `<button class="chip" data-ao="sub" data-v="${s}" aria-pressed="${LB.sub === s}">${s}</button>`).join('')}</span></div>` : ''}</section>
      <section class="card ao-daily" id="ao-daily"><div class="ao-head"><h2>Tantangan Harian</h2><span class="small muted">${new Date(day + 'T00:00:00').toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long' })}</span></div>
        <p>10 soal campuran yang sama untuk semua orang hari ini. Bandingkan skormu dengan pengguna lain.</p>
        ${d ? `<div class="ao-dres"><b>${d.score}</b><span>poin hari ini · ${d.correct}/10 benar</span></div>` : ''}
        <div class="row"><button class="btn btn-gold" data-ao="daily">${d ? 'Latihan ulang (tidak dihitung)' : 'Mulai tantangan hari ini'}</button>${canOnline() ? '<a class="btn btn-ghost btn-s" href="#peringkat" data-ao="rank-daily">Peringkat hari ini</a>' : ''}</div></section>
    </div>`;
  }
  function paintLobby() {
    const ar = AR(); if (!ar || ar.G || !ar.root || ar.root.hidden) return;
    const old = $('.ao-top', ar.root); if (!old) return;
    const tmp = document.createElement('div'); tmp.innerHTML = lobbyHTML(); old.replaceWith(tmp.firstElementChild);
  }

  /* ---------------- interaksi ---------------- */
  document.addEventListener('click', (e) => {
    const ar = AR(); if (!ar || !ar.root || !ar.root.contains(e.target)) return;
    const G = ar.G;
    const opt = e.target.closest('[data-opt]');
    if (opt && !opt.disabled && G) {
      if (G.mode === 'online' && G.phase === 'q') answer(G, +opt.dataset.opt);
      if (G.mode === 'daily' && G.phase === 'q') dailyPick(G, +opt.dataset.opt);
      return;
    }
    const el = e.target.closest('[data-ao]'); if (!el) return;
    const a = el.dataset.ao;
    if (a === 'sub') { LB.sub = el.dataset.v; trackMe(); paintLobby(); }
    else if (a === 'fill') { LB.fill = el.checked; }
    else if (a === 'search') startSearch();
    else if (a === 'cancel') { stopSearch(); paintLobby(); }
    else if (a === 'bot') startBot();
    else if (a === 'challenge') challenge(el.dataset.v);
    else if (a === 'daily') startDaily();
    else if (a === 'd-next' && G && G.mode === 'daily') dailyNext(G);
    else if (a === 'rank-daily') { try { sessionStorage.setItem('skd-rank-tab', 'harian'); } catch (err) { /* abaikan */ } }
    else if (a === 'sfx') { const on = window.SFX.toggle(); el.setAttribute('aria-pressed', on); el.innerHTML = on ? '🔊' : '🔇'; el.title = on ? 'Matikan suara' : 'Nyalakan suara'; if (on) SFX.ok(); }
  });
  function onKey(e, idx, k) {
    const G = AR().G;
    if (G.mode === 'online' && G.phase === 'q' && idx >= 0 && idx < G.qs[G.i].o.length && G.myPick == null) { e.preventDefault(); answer(G, idx); }
    else if (G.mode === 'daily') {
      if (G.phase === 'q' && idx >= 0 && idx < G.qs[G.i].o.length) { e.preventDefault(); dailyPick(G, idx); }
      else if (G.phase === 'reveal' && k === 'enter' && e.target.tagName !== 'BUTTON') { e.preventDefault(); dailyNext(G); }
    }
  }

  window.ARENA_ONLINE = {
    lobbyHTML, view: (G) => (G.mode === 'daily' ? viewDaily(G) : viewOnline(G)), onKey, abort, today,
    enter() { if (canOnline()) joinLobby(); },
    exit() { abort(); leaveLobby(); },
    _test: { withSeed, seededQs, VER, points },
  };
  window.addEventListener('pagehide', () => { abort(); leaveLobby(); });
  if (window.CLOUD) window.CLOUD.on('auth', () => { leaveLobby(); LB.st = 'idle'; });
})();
