/* =====================================================================
   ONLINE: halaman Masuk/Daftar, Akun, Peringkat, Admin, chip akun di
   header, pengumuman di Beranda, dan sinkronisasi progres per akun.
   Tanpa config Supabase, situs tetap berjalan sebagai "tamu".
   ===================================================================== */
(function () {
  const A = () => window.APP, CL = () => window.CLOUD;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pad = (n) => String(n).padStart(2, '0');
  const dstr = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const keyFor = (uid) => `${A().KEY0}:${uid}`;
  const nameOf = (p) => (p ? p.display_name || p.username : '');
  const initial = (p) => (nameOf(p) || '?').trim().charAt(0).toUpperCase();
  const ago = (iso) => {
    if (!iso) return '–';
    const s = (Date.now() - new Date(iso).getTime()) / 1000;
    if (s < 90) return 'baru saja'; if (s < 3600) return `${Math.round(s / 60)} menit lalu`; if (s < 86400) return `${Math.round(s / 3600)} jam lalu`;
    return `${Math.round(s / 86400)} hari lalu`;
  };
  const toast = (m) => A().toast(m);
  let lastRoute = 'beranda', pendingBack = null;

  /* ------------------------------------------------------------------
     Ringkasan untuk peringkat (dihitung dari progres)
     ------------------------------------------------------------------ */
  function weekStart(d = new Date()) { const x = new Date(d); const k = (x.getDay() + 6) % 7; x.setDate(x.getDate() - k); x.setHours(0, 0, 0, 0); return x; }
  const weekKey = () => dstr(weekStart());
  function summary(S) {
    const done = Object.keys(S.done || {}), ws = weekStart(), we = new Date(ws); we.setDate(we.getDate() + 7);
    const inWeek = done.filter((id) => { const d = new Date(id.slice(0, 10) + 'T00:00:00'); return d >= ws && d < we; }).length;
    const st = S.stat || {}, ar = S.arena || {}, on = ar.online || {};
    const full = (S.hist || []).filter((h) => h.mode === 'full');
    return {
      tasks_done: done.length, tasks_week: inWeek, week_key: weekKey(), active_days: Object.keys(S.act || {}).length,
      streak: A().streakN(), xp: ar.xp || 0, rating: on.rating || 1000, wins: on.wins || 0, matches: on.matches || 0,
      answered: Object.values(st).reduce((t, v) => t + (v[2] || 0), 0), best_tryout: full.reduce((m, h) => Math.max(m, h.tot || 0), 0),
    };
  }

  /* ------------------------------------------------------------------
     Sinkronisasi
     ------------------------------------------------------------------ */
  const SY = { state: 'idle', at: null, err: '', timer: 0, lastSum: '', busy: false, again: false };
  const meaningful = (d) => !!d && ((d.hist || []).length || Object.keys(d.done || {}).length || Object.keys(d.stat || {}).length || (d.arena && d.arena.xp));
  async function onAuth({ user }) {
    paintChip();
    if (!user) {
      try { localStorage.removeItem('skd-active-key'); } catch (e) { /* abaikan */ }
      if (A().KEY !== A().KEY0) A().setStore(A().KEY0, null);
      A().setCustom([]);
      return;
    }
    const key = keyFor(user.id);
    try { localStorage.setItem('skd-active-key', key); } catch (e) { /* abaikan */ }
    SY.state = 'pull';
    let remote = null;
    try { remote = await CL().pullProgress(); } catch (e) { SY.state = 'error'; SY.err = e.message; }
    const local = A().peek(key);
    const rT = remote && remote.updated_at ? new Date(remote.updated_at).getTime() : 0;
    let use = null, push = false;
    if (remote && meaningful(remote.data)) {
      if (local && meaningful(local) && (local._t || 0) > rT + 2000) { use = local; push = true; } else use = remote.data;
    } else if (local && meaningful(local)) { use = local; push = true; }
    else {
      const guest = A().peek(A().KEY0);
      if (meaningful(guest) && !(guest._moved || []).includes(user.id) && await A().ask('Pakai progres di perangkat ini?', `Akun <b>${esc(nameOf(CL().profile))}</b> belum punya progres. Progres tamu di perangkat ini (jadwal yang dicentang, riwayat try out, statistik) bisa dipindahkan ke akun ini.`, 'Pindahkan ke akun', 'Mulai dari nol')) {
        use = Object.assign({}, guest); delete use._moved; push = true;
        guest._moved = (guest._moved || []).concat(user.id); try { localStorage.setItem(A().KEY0, JSON.stringify(guest)); } catch (e) { /* abaikan */ }
      } else use = A().blank();
    }
    A().setStore(key, use);
    if (SY.state !== 'error') { SY.state = 'ok'; SY.at = remote ? remote.updated_at : null; }
    if (push) schedulePush(0);
    else pushSummary(true);
    try { A().setCustom(await CL().customQuestions()); } catch (e) { /* abaikan */ }
    if (location.hash === '#masuk') location.hash = pendingBack || '#beranda';
    pendingBack = null;
    paintChip();
  }
  function schedulePush(ms = 3000) {
    clearTimeout(SY.timer);
    SY.timer = setTimeout(pushNow, ms);
    if (SY.state !== 'error') SY.state = 'dirty';
    paintSync();
  }
  async function pushNow() {
    const C = CL(); if (!C || !C.user) return;
    if (A().KEY !== keyFor(C.user.id)) return;
    if (SY.busy) { SY.again = true; return; }
    SY.busy = true; SY.state = 'push'; paintSync();
    try {
      const data = JSON.parse(JSON.stringify(A().S));
      await C.pushProgress(data);
      await pushSummary();
      SY.state = 'ok'; SY.at = new Date().toISOString(); SY.err = '';
    } catch (e) { SY.state = 'error'; SY.err = e.message; }
    SY.busy = false; paintSync();
    if (SY.again) { SY.again = false; schedulePush(1500); }
  }
  async function pushSummary(force) {
    const C = CL(); if (!C || !C.user || !C.profile) return;
    const sum = summary(A().S), js = JSON.stringify(sum);
    if (!force && js === SY.lastSum) return;
    SY.lastSum = js;
    try { await C.updateProfile(Object.assign(sum, { last_seen: new Date().toISOString() })); } catch (e) { /* abaikan */ }
  }
  (window.APP_HOOKS = window.APP_HOOKS || { save: [], render: [] }).save.push(() => {
    const C = CL(); if (C && C.user && A() && A().KEY === keyFor(C.user.id)) schedulePush();
  });
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && SY.state === 'dirty') pushNow(); });

  /* ------------------------------------------------------------------
     Chip akun di header + pengumuman
     ------------------------------------------------------------------ */
  function paintChip() {
    let el = $('#acct');
    const top = $('.top-in'); if (!top) return;
    if (!el) { el = document.createElement('a'); el.id = 'acct'; el.className = 'acct'; top.insertBefore(el, $('#streak')); }
    const C = CL();
    if (!C || !C.enabled) { el.hidden = true; return; }
    el.hidden = false;
    if (C.user && C.profile) { el.href = '#akun'; el.innerHTML = `<span class="acct-av">${esc(initial(C.profile))}</span><span class="acct-n">${esc(C.profile.username)}</span>`; el.title = 'Akun saya'; el.classList.add('in'); }
    else { el.href = '#masuk'; el.innerHTML = `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-8 8-8s8 3.6 8 8"/></svg><span class="acct-n">Masuk</span>`; el.title = 'Masuk atau daftar'; el.classList.remove('in'); }
  }
  let annCache = null, annAt = 0;
  async function paintAnnouncements() {
    const C = CL(); if (!C || !C.enabled) return;
    const host = $('#v-beranda > .wrap'); if (!host) return;
    if (!annCache || Date.now() - annAt > 300000) { try { annCache = await C.announcements(); annAt = Date.now(); } catch (e) { annCache = []; } }
    if (!annCache.length || $('#v-beranda').hidden) return;
    const box = document.createElement('section'); box.className = 'ann'; box.setAttribute('aria-label', 'Pengumuman');
    box.innerHTML = annCache.map((a) => `<div class="ann-i"><b>${esc(a.title)}</b>${a.body ? `<p>${esc(a.body).replace(/\n/g, '<br>')}</p>` : ''}<small>${ago(a.created_at)}</small></div>`).join('');
    const old = $('.ann', host); if (old) old.remove();
    host.insertBefore(box, host.firstChild);
  }
  function paintJadwalLink() {
    const C = CL(), h = document.querySelector('#v-jadwal .page-h');
    if (!h || !C || !C.enabled || !C.user || h.querySelector('.rank-cta')) return;
    const p = document.createElement('p'); p.className = 'rank-cta small';
    p.innerHTML = 'Setiap tugas yang kamu centang menambah poin di <a href="#peringkat">peringkat paling rajin</a>.';
    h.appendChild(p);
  }
  A && (window.APP_HOOKS.render.push((r) => { lastRoute = r; if (r === 'beranda') paintAnnouncements(); if (r === 'jadwal') paintJadwalLink(); }));

  /* ------------------------------------------------------------------
     Dialog isian (memakai <dialog id="dlg">)
     ------------------------------------------------------------------ */
  function promptDlg(title, body, fields, okText = 'Simpan', danger = false) {
    const dlg = $('#dlg');
    dlg.innerHTML = `<form method="dialog" class="pdlg"><h3>${esc(title)}</h3>${body ? `<p class="muted">${body}</p>` : ''}${fields.map((f, i) => `<label class="fld"><span>${esc(f.label)}</span><input name="f${i}" type="${f.type || 'text'}" value="${esc(f.value || '')}" ${f.min ? `minlength="${f.min}"` : ''} autocomplete="off"></label>`).join('')}<div class="row"><button class="btn btn-ghost" value="no">Batal</button><button class="btn ${danger ? 'btn-danger' : ''}" value="ok">${esc(okText)}</button></div></form>`;
    return new Promise((res) => {
      dlg.addEventListener('close', () => res(dlg.returnValue === 'ok' ? fields.map((_, i) => dlg.querySelector(`[name=f${i}]`).value) : null), { once: true });
      dlg.returnValue = ''; dlg.showModal(); const inp = dlg.querySelector('input'); if (inp) inp.focus();
    });
  }

  /* ------------------------------------------------------------------
     Halaman: Masuk / Daftar
     ------------------------------------------------------------------ */
  let authTab = 'masuk', regInfo = null;
  function notReady(title) {
    return `<div class="wrap"><div class="page-h"><h1>${title}</h1><p class="sub">Akun online belum diaktifkan di situs ini.</p></div>
      <section class="card narrow"><p>Pemilik situs perlu menghubungkan Supabase (gratis) dan mengisi <code>assets/js/config.js</code>. Panduannya ada di README, bagian <b>Mengaktifkan akun online</b>.</p>
      <p class="muted">Sementara itu, semua fitur tetap bisa dipakai sebagai tamu. Progres tersimpan di browser perangkat ini.</p><a class="btn" href="#beranda">Kembali ke Beranda</a></section></div>`;
  }
  function renderMasuk(el) {
    const C = CL();
    if (!C || !C.enabled) { el.innerHTML = notReady('Masuk'); return; }
    if (C.user && C.profile) { location.hash = '#akun'; return; }
    const reg = authTab === 'daftar';
    el.innerHTML = `<div class="wrap"><div class="auth">
      <section class="card auth-card">
        <div class="seg auth-seg" role="tablist"><button role="tab" aria-pressed="${!reg}" data-on="tab" data-v="masuk">Masuk</button><button role="tab" aria-pressed="${reg}" data-on="tab" data-v="daftar">Daftar akun baru</button></div>
        <form class="auth-f" data-form="${reg ? 'daftar' : 'masuk'}" novalidate>
          <h1>${reg ? 'Buat akun' : 'Selamat datang kembali'}</h1>
          <label class="fld"><span>Username</span><input name="u" autocomplete="username" autocapitalize="none" spellcheck="false" required maxlength="20" placeholder="contoh: rina_skd"><small class="fld-h" id="u-h">${reg ? '3–20 karakter: huruf kecil, angka, atau garis bawah.' : ''}</small></label>
          ${reg ? '<label class="fld"><span>Nama tampilan <i>(boleh dikosongkan)</i></span><input name="d" maxlength="40" placeholder="Nama yang muncul di peringkat"></label>' : ''}
          <label class="fld"><span>Kata sandi</span><input name="p" type="password" autocomplete="${reg ? 'new-password' : 'current-password'}" required minlength="8"></label>
          ${reg ? '<label class="fld"><span>Ulangi kata sandi</span><input name="p2" type="password" autocomplete="new-password" required minlength="8"></label>' : ''}
          ${reg ? `<label class="fld" id="inv" ${regInfo && regInfo.code_required && regInfo.has_admin ? '' : 'hidden'}><span>Kode undangan</span><input name="i" autocomplete="off" placeholder="Minta ke admin"></label>` : ''}
          <p class="auth-err" role="alert" hidden></p>
          <button class="btn auth-go" type="submit">${reg ? 'Daftar dan masuk' : 'Masuk'}</button>
          ${reg ? '<p class="small muted">Tidak memakai email. Kalau lupa kata sandi, admin bisa meresetnya dari halaman admin.</p>' : '<p class="small muted">Lupa kata sandi? Hubungi admin situs ini untuk mereset.</p>'}
        </form>
      </section>
      <aside class="auth-side">
        <h2>Kenapa pakai akun?</h2>
        <ul class="auth-why"><li><b>Progres aman</b> di semua perangkat: jadwal yang dicentang, riwayat try out, statistik, dan XP Arena.</li><li><b>Tanding langsung</b> di Arena melawan pengguna lain yang sedang online.</li><li><b>Peringkat</b> siapa yang paling rajin menyelesaikan jadwal belajar.</li><li><b>Pindah akun</b> kapan saja; progres tiap akun terpisah.</li></ul>
        <p class="small muted">Tanpa akun pun semua latihan tetap bisa dipakai. Progres tamu hanya tersimpan di browser ini.</p>
      </aside></div></div>`;
    if (reg && !regInfo) C.registrationStatus().then((r) => { regInfo = r; if (location.hash === '#masuk' && authTab === 'daftar') { const inv = $('#inv'); if (inv) inv.hidden = !(r && r.code_required && r.has_admin); if (r && r.has_admin && !r.open) showErr('Pendaftaran sedang ditutup oleh admin.'); if (r && !r.has_admin) { const h = $('#u-h'); if (h) h.innerHTML = '3–20 karakter. <b>Akun pertama otomatis menjadi admin.</b>'; } } }).catch(() => {});
  }
  const showErr = (m) => { const e = $('.auth-err'); if (e) { e.textContent = m; e.hidden = !m; } };
  let uTimer = 0;
  document.addEventListener('input', (e) => {
    if (e.target.matches('.auth-f[data-form=daftar] [name=u]')) {
      const v = e.target.value.trim().toLowerCase(), h = $('#u-h'); clearTimeout(uTimer);
      if (!v) { h.textContent = '3–20 karakter: huruf kecil, angka, atau garis bawah.'; h.className = 'fld-h'; return; }
      if (!CL().USER_RE.test(v)) { h.textContent = 'Hanya huruf kecil, angka, dan _ (3–20 karakter).'; h.className = 'fld-h bad'; return; }
      uTimer = setTimeout(async () => { try { const ok = await CL().usernameAvailable(v); h.textContent = ok ? `"${v}" tersedia` : `"${v}" sudah dipakai`; h.className = 'fld-h ' + (ok ? 'ok' : 'bad'); } catch (err) { /* abaikan */ } }, 400);
    }
  });
  document.addEventListener('submit', async (e) => {
    const f = e.target.closest('[data-form]'); if (!f) return;
    e.preventDefault();
    const kind = f.dataset.form, v = (n) => (f.querySelector(`[name=${n}]`) || {}).value || '';
    const btn = f.querySelector('button[type=submit]'); if (btn) { btn.disabled = true; }
    showErr('');
    try {
      if (kind === 'masuk') { await CL().login({ username: v('u'), password: v('p') }); toast(`Halo, ${nameOf(CL().profile)}!`); }
      else if (kind === 'daftar') {
        if (v('p') !== v('p2')) throw new Error('Kedua kata sandi tidak sama.');
        await CL().register({ username: v('u'), password: v('p'), display: v('d'), invite: v('i') });
        toast(CL().isAdmin ? 'Akun dibuat. Kamu admin pertama situs ini.' : 'Akun dibuat. Selamat belajar!');
      } else if (kind === 'nama') { await CL().updateProfile({ display_name: v('d').trim().slice(0, 40) }); toast('Nama tampilan disimpan'); A().render(); }
      else if (kind === 'sandi') {
        if (v('p') !== v('p2')) throw new Error('Kedua kata sandi tidak sama.');
        await CL().changePassword(v('p')); f.reset(); toast('Kata sandi diganti');
      } else if (kind === 'ann') { await CL().admin.addAnnouncement(v('t').trim(), v('b').trim()); annCache = null; toast('Pengumuman diterbitkan'); renderAdmin($('#v-admin')); }
      else if (kind === 'reg') { await CL().admin.setRegistration(f.querySelector('[name=o]').checked, v('c').trim()); toast('Pengaturan pendaftaran disimpan'); renderAdmin($('#v-admin')); }
      else if (kind === 'soal') { await CL().admin.addQuestion(readQuestion(f)); toast('Soal tambahan disimpan'); reloadCustom(); renderAdmin($('#v-admin')); }
    } catch (err) {
      const box = f.querySelector('.auth-err, .form-err'); if (box) { box.textContent = err.message; box.hidden = false; } else toast(err.message);
    }
    if (btn && btn.isConnected) btn.disabled = false;
  });

  /* ------------------------------------------------------------------
     Halaman: Akun
     ------------------------------------------------------------------ */
  function syncText() {
    if (SY.state === 'push' || SY.state === 'pull') return 'Menyimpan ke server…';
    if (SY.state === 'dirty') return 'Ada perubahan, menyimpan sebentar lagi…';
    if (SY.state === 'error') return `Gagal menyimpan: ${esc(SY.err)}. Progres tetap aman di perangkat ini dan akan dicoba lagi.`;
    return SY.at ? `Tersimpan di server ${ago(SY.at)}.` : 'Tersinkron.';
  }
  function paintSync() { const el = $('#sync-st'); if (el) { el.innerHTML = syncText(); el.dataset.s = SY.state; } }
  function renderAkun(el) {
    const C = CL();
    if (!C || !C.enabled) { el.innerHTML = notReady('Akun'); return; }
    if (!C.user || !C.profile) { pendingBack = '#akun'; location.hash = '#masuk'; return; }
    const p = C.profile, s = summary(A().S);
    el.innerHTML = `<div class="wrap"><div class="page-h"><h1>Akun saya</h1><p class="sub">Progres akun ini tersimpan di server dan bisa dibuka dari perangkat mana pun.</p></div>
      <div class="golden">
        <section class="card prof">
          <div class="prof-h"><span class="prof-av">${esc(initial(p))}</span><div><h2>${esc(nameOf(p))}</h2><p class="muted">@${esc(p.username)} · ${p.role === 'admin' ? '<b class="role-a">Admin</b>' : 'Anggota'} · bergabung ${new Date(p.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</p></div></div>
          <ul class="prof-st"><li><b>${s.tasks_done}</b><span>tugas jadwal selesai</span></li><li><b>${s.tasks_week}</b><span>tugas minggu ini</span></li><li><b>${s.active_days}</b><span>hari belajar</span></li><li><b>${s.streak}</b><span>hari beruntun</span></li><li><b>${s.xp}</b><span>XP Arena</span></li><li><b>${s.rating}</b><span>rating tanding</span></li></ul>
          <p class="sync" id="sync-st" data-s="${SY.state}">${syncText()}</p>
          <div class="row"><button class="btn btn-ghost btn-s" data-on="sync">Simpan ke server sekarang</button><a class="btn btn-ghost btn-s" href="#peringkat">Lihat peringkat</a>${C.isAdmin ? '<a class="btn btn-gold btn-s" href="#admin">Buka halaman admin</a>' : ''}</div>
        </section>
        <aside class="card">
          <h3>Ganti akun atau keluar</h3>
          <p class="small muted">Setiap akun punya progres sendiri. Setelah keluar, situs kembali ke mode tamu di perangkat ini.</p>
          <label class="chk"><input type="checkbox" id="wipe"> Hapus juga salinan progres akun ini dari perangkat ini (disarankan di komputer umum)</label>
          <div class="row"><button class="btn" data-on="switch">Ganti akun</button><button class="btn btn-ghost" data-on="logout">Keluar</button></div>
        </aside>
      </div>
      <div class="golden">
        <section class="card"><h3>Nama tampilan</h3><form data-form="nama" class="inline-f"><label class="fld"><span>Nama yang muncul di peringkat</span><input name="d" maxlength="40" value="${esc(p.display_name)}"></label><p class="form-err" hidden></p><button class="btn btn-s">Simpan nama</button></form></section>
        <section class="card"><h3>Ganti kata sandi</h3><form data-form="sandi" class="inline-f"><label class="fld"><span>Kata sandi baru</span><input name="p" type="password" minlength="8" autocomplete="new-password"></label><label class="fld"><span>Ulangi</span><input name="p2" type="password" minlength="8" autocomplete="new-password"></label><p class="form-err" hidden></p><button class="btn btn-s">Ganti kata sandi</button></form></section>
      </div></div>`;
  }

  /* ------------------------------------------------------------------
     Halaman: Peringkat
     ------------------------------------------------------------------ */
  let rankTab = 'rajin';
  const RANKS = {
    rajin: { t: 'Paling rajin', d: 'Poin rajin = tugas jadwal yang diselesaikan × 10 + hari belajar × 5.', main: (r) => r.rajin, mainL: 'poin rajin', sub: (r) => `${r.tasks_done} tugas · ${r.active_days} hari belajar · beruntun ${r.streak}` },
    minggu: { t: 'Minggu ini', d: 'Jumlah tugas jadwal yang diselesaikan sejak Senin minggu ini.', main: (r) => r.tasks_week, mainL: 'tugas', sub: (r) => `${r.tasks_done} tugas sejak awal · beruntun ${r.streak} hari` },
    arena: { t: 'Arena', d: 'Rating dari tanding online. Menang melawan pemain berating tinggi menaikkan rating lebih banyak.', main: (r) => r.rating, mainL: 'rating', sub: (r) => `${r.wins} menang dari ${r.matches} tanding · ${r.xp} XP` },
    harian: { t: 'Tantangan hari ini', d: 'Soal tantangan harian sama untuk semua orang. Hanya percobaan pertama setiap hari yang dihitung.', main: (r) => r.score, mainL: 'poin', sub: (r) => `${r.correct}/10 benar · ${Math.round(r.ms / 1000)} detik` },
  };
  async function renderPeringkat(el) {
    const C = CL();
    try { const t = sessionStorage.getItem('skd-rank-tab'); if (t && RANKS[t]) { rankTab = t; sessionStorage.removeItem('skd-rank-tab'); } } catch (e) { /* abaikan */ }
    if (!C || !C.enabled) { el.innerHTML = notReady('Peringkat'); return; }
    if (!C.user) { el.innerHTML = `<div class="wrap"><div class="page-h"><h1>Peringkat</h1><p class="sub">Lihat siapa yang paling rajin menyelesaikan jadwal belajar dan siapa juara Arena.</p></div><section class="card narrow"><p>Masuk dulu untuk melihat dan ikut peringkat.</p><a class="btn" href="#masuk" data-on="back" data-v="#peringkat">Masuk atau daftar</a></section></div>`; return; }
    const R = RANKS[rankTab];
    el.innerHTML = `<div class="wrap"><div class="page-h"><h1>Peringkat</h1><p class="sub">${R.d}</p></div>
      <div class="seg rank-seg" role="tablist">${Object.keys(RANKS).map((k) => `<button role="tab" aria-pressed="${k === rankTab}" data-on="rank" data-v="${k}">${RANKS[k].t}</button>`).join('')}</div>
      <section class="card rank-card"><p class="muted">Memuat peringkat…</p></section></div>`;
    try {
      pushSummary();
      const rows = rankTab === 'harian' ? await C.dailyBoard(window.ARENA_ONLINE ? window.ARENA_ONLINE.today() : dstr(new Date())) : await C.leaderboard(rankTab, weekKey());
      const me = C.user.id, myIdx = rows.findIndex((r) => (r.id || r.user_id) === me);
      const card = $('.rank-card', el); if (!card) return;
      card.innerHTML = rows.length ? `<ol class="rank">${rows.map((r, i) => `<li class="${(r.id || r.user_id) === me ? 'me' : ''}${i < 3 ? ' top' + (i + 1) : ''}"><span class="rk">${i + 1}</span><span class="rank-av">${esc(initial(r))}</span><span class="rank-n"><b>${esc(nameOf(r))}</b><small>@${esc(r.username)} · ${R.sub(r)}</small></span><span class="rank-v"><b>${R.main(r)}</b><small>${R.mainL}</small></span></li>`).join('')}</ol>
        ${myIdx < 0 ? `<p class="small muted">Kamu belum masuk daftar ini. ${rankTab === 'harian' ? 'Mainkan Tantangan Harian di Arena.' : rankTab === 'arena' ? 'Ikuti tanding online di Arena.' : 'Centang tugas di Jadwal untuk mengumpulkan poin.'}</p>` : ''}`
        : `<p class="muted">Belum ada data. ${rankTab === 'harian' ? 'Jadilah yang pertama memainkan Tantangan Harian hari ini!' : 'Ajak teman bergabung.'}</p>`;
    } catch (e) { const card = $('.rank-card', el); if (card) card.innerHTML = `<p class="bad-t">${esc(e.message)}</p>`; }
  }

  /* ------------------------------------------------------------------
     Halaman: Admin
     ------------------------------------------------------------------ */
  let admTab = 'ringkas', admQ = '';
  const ADM = { ringkas: 'Ringkasan', pengguna: 'Pengguna', umum: 'Pengumuman', soal: 'Soal tambahan', daftar: 'Pendaftaran', tanding: 'Riwayat tanding' };
  function readQuestion(f) {
    const v = (n) => (f.querySelector(`[name=${n}]`) || {}).value || '';
    const s = v('s'), opts = [0, 1, 2, 3, 4].map((i) => v('o' + i).trim());
    if (opts.some((x) => !x)) throw new Error('Isi kelima pilihan jawaban.');
    if (v('q').trim().length < 5) throw new Error('Pertanyaan terlalu pendek.');
    let o, a = null;
    if (s === 'TKP') {
      const sc = [0, 1, 2, 3, 4].map((i) => +v('sc' + i));
      if (sc.some((x) => !(x >= 1 && x <= 5))) throw new Error('Skor TKP tiap pilihan harus 1–5.');
      if (new Set(sc).size !== 5) throw new Error('Skor TKP sebaiknya berbeda semua (1, 2, 3, 4, 5).');
      o = opts.map((t, i) => [t, sc[i]]);
    } else { o = opts; a = +((f.querySelector('[name=a]:checked') || {}).value ?? -1); if (!(a >= 0)) throw new Error('Pilih jawaban yang benar.'); }
    return { s, sub: v('sub'), q: v('q').trim(), o, a, p: v('p').trim() };
  }
  async function reloadCustom() { try { A().setCustom(await CL().customQuestions()); } catch (e) { /* abaikan */ } }
  async function renderAdmin(el) {
    const C = CL();
    if (!C || !C.enabled) { el.innerHTML = notReady('Admin'); return; }
    if (!C.user) { pendingBack = '#admin'; location.hash = '#masuk'; return; }
    if (!C.isAdmin) { el.innerHTML = `<div class="wrap"><div class="page-h"><h1>Admin</h1></div><section class="card narrow"><p>Halaman ini hanya untuk admin.</p><a class="btn" href="#beranda">Kembali</a></section></div>`; return; }
    el.innerHTML = `<div class="wrap"><div class="page-h"><h1>Halaman admin</h1><p class="sub">Kelola pengguna, pengumuman, soal tambahan, dan pendaftaran.</p></div>
      <div class="seg adm-seg" role="tablist">${Object.keys(ADM).map((k) => `<button role="tab" aria-pressed="${k === admTab}" data-on="adm" data-v="${k}">${ADM[k]}</button>`).join('')}</div>
      <div id="adm-body"><section class="card"><p class="muted">Memuat…</p></section></div></div>`;
    const body = $('#adm-body', el);
    try { body.innerHTML = await ADMV[admTab](); } catch (e) { body.innerHTML = `<section class="card"><p class="bad-t">${esc(e.message)}</p></section>`; }
  }
  let usersCache = [];
  const ADMV = {
    async ringkas() {
      const n = await CL().admin.counts(), reg = await CL().admin.getRegistration();
      return `<div class="adm-kpi"><div><b>${n.users}</b><span>akun terdaftar</span></div><div><b>${n.active}</b><span>aktif 24 jam terakhir</span></div><div><b>${n.matches}</b><span>hasil tanding tersimpan</span></div><div><b>${reg && reg.open ? 'Dibuka' : 'Ditutup'}</b><span>pendaftaran${reg && reg.code ? ' · pakai kode' : ''}</span></div></div>
        <section class="card"><h3>Tugas admin</h3><ul class="tips"><li><b>Lupa kata sandi:</b> buka tab Pengguna → Reset sandi, lalu berikan sandi sementara kepada pemiliknya.</li><li><b>Akun bermasalah:</b> nonaktifkan dulu (bisa diaktifkan lagi), hapus hanya bila perlu.</li><li><b>Grup tertutup:</b> di tab Pendaftaran, pasang kode undangan atau tutup pendaftaran.</li><li><b>Soal tambahan</b> langsung muncul di Latihan, Try Out, dan Arena untuk semua pengguna yang masuk.</li></ul>
        <p class="small muted">Catatan keamanan: skor dan progres dihitung di perangkat pengguna, jadi peringkat cocok untuk motivasi kelompok belajar, bukan untuk hadiah bernilai.</p></section>`;
    },
    async pengguna() {
      usersCache = await CL().admin.users();
      return `<section class="card"><div class="adm-tools"><input class="adm-search" placeholder="Cari username atau nama…" value="${esc(admQ)}" aria-label="Cari pengguna"><span class="small muted">${usersCache.length} akun</span></div><div class="tbl-wrap">${usersTable()}</div></section>`;
    },
    async umum() {
      const list = await CL().admin.announcements();
      return `<div class="golden"><section class="card"><h3>Pengumuman baru</h3><form data-form="ann"><label class="fld"><span>Judul</span><input name="t" maxlength="120" required></label><label class="fld"><span>Isi (boleh kosong)</span><textarea name="b" rows="4" maxlength="2000"></textarea></label><p class="form-err" hidden></p><button class="btn">Terbitkan</button></form><p class="small muted">Pengumuman aktif tampil di bagian atas Beranda untuk semua pengunjung.</p></section>
        <section class="card"><h3>Daftar pengumuman</h3>${list.length ? `<ul class="adm-list">${list.map((a) => `<li class="${a.active ? '' : 'off'}"><div><b>${esc(a.title)}</b><small>${ago(a.created_at)}${a.active ? '' : ' · disembunyikan'}</small>${a.body ? `<p>${esc(a.body)}</p>` : ''}</div><div class="row"><button class="btn btn-ghost btn-s" data-on="ann-toggle" data-id="${a.id}" data-v="${a.active ? 0 : 1}">${a.active ? 'Sembunyikan' : 'Tampilkan'}</button><button class="btn btn-ghost btn-s" data-on="ann-del" data-id="${a.id}">Hapus</button></div></li>`).join('')}</ul>` : '<p class="muted">Belum ada pengumuman.</p>'}</section></div>`;
    },
    async soal() {
      const list = await CL().admin.questions(), subs = (s) => A().subsOf(s);
      const subOpts = (s) => subs(s).map((x) => `<option>${esc(x)}</option>`).join('');
      return `<div class="golden"><section class="card"><h3>Tambah soal</h3>
        <form data-form="soal" class="soal-f">
          <div class="row2"><label class="fld"><span>Subtes</span><select name="s" data-on-change="soal-s"><option>TWK</option><option>TIU</option><option>TKP</option></select></label><label class="fld"><span>Sub-materi</span><select name="sub">${subOpts('TWK')}</select></label></div>
          <label class="fld"><span>Pertanyaan</span><textarea name="q" rows="4" required></textarea></label>
          <fieldset class="soal-o"><legend>Pilihan jawaban <span class="small muted soal-hint">— tandai yang benar</span></legend>${[0, 1, 2, 3, 4].map((i) => `<div class="soal-row"><span class="opt-l">${'ABCDE'[i]}</span><input name="o${i}" placeholder="Pilihan ${'ABCDE'[i]}" required><label class="soal-ok"><input type="radio" name="a" value="${i}" ${i === 0 ? 'checked' : ''}> benar</label><label class="soal-sc" hidden>skor <input name="sc${i}" type="number" min="1" max="5" value="${5 - i}"></label></div>`).join('')}</fieldset>
          <label class="fld"><span>Pembahasan</span><textarea name="p" rows="3"></textarea></label>
          <p class="form-err" hidden></p><button class="btn">Simpan soal</button></form></section>
        <section class="card"><h3>Soal tambahan (${list.length})</h3>${list.length ? `<ul class="adm-list">${list.map((q) => `<li class="${q.active ? '' : 'off'}"><div><span class="tag tag-${q.s}">${q.s}</span> <small>${esc(q.sub)}${q.active ? '' : ' · nonaktif'}</small><p>${esc(q.q.slice(0, 160))}${q.q.length > 160 ? '…' : ''}</p></div><div class="row"><button class="btn btn-ghost btn-s" data-on="q-toggle" data-id="${q.id}" data-v="${q.active ? 0 : 1}">${q.active ? 'Nonaktifkan' : 'Aktifkan'}</button><button class="btn btn-ghost btn-s" data-on="q-del" data-id="${q.id}">Hapus</button></div></li>`).join('')}</ul>` : '<p class="muted">Belum ada soal tambahan. Soal yang kamu tambahkan ikut muncul di Latihan, Try Out, dan Arena.</p>'}</section></div>`;
    },
    async daftar() {
      const r = (await CL().admin.getRegistration()) || { open: true, code: '' };
      return `<section class="card narrow"><h3>Pendaftaran akun baru</h3><form data-form="reg">
        <label class="chk"><input type="checkbox" name="o" ${r.open ? 'checked' : ''}> Pendaftaran dibuka</label>
        <label class="fld"><span>Kode undangan (kosongkan bila tidak perlu)</span><input name="c" value="${esc(r.code || '')}" maxlength="40" autocomplete="off"></label>
        <p class="form-err" hidden></p><button class="btn">Simpan</button></form>
        <p class="small muted">Dengan kode undangan, hanya orang yang kamu beri kode yang bisa mendaftar, cocok untuk kelompok belajar tertutup.</p></section>`;
    },
    async tanding() {
      const rows = await CL().admin.matches();
      return `<section class="card"><h3>Hasil tanding terbaru</h3>${rows.length ? `<div class="tbl-wrap"><table class="adm-t"><thead><tr><th>Waktu</th><th>Pengguna</th><th>Peringkat</th><th>Pemain</th><th>Skor</th><th>Benar</th><th>Rating</th></tr></thead><tbody>${rows.map((r) => `<tr><td>${ago(r.created_at)}</td><td>${esc(r.who ? nameOf(r.who) : '?')}</td><td>${r.place} dari ${r.players}</td><td>${r.humans} orang${r.players > r.humans ? ` + ${r.players - r.humans} bot` : ''}</td><td>${r.score}</td><td>${r.correct}/${r.rounds}</td><td>${r.rating_after ?? '–'}</td></tr>`).join('')}</tbody></table></div>` : '<p class="muted">Belum ada tanding online.</p>'}</section>`;
    },
  };
  function usersTable() {
    const q = admQ.trim().toLowerCase(), me = CL().user.id;
    const rows = usersCache.filter((u) => !q || u.username.includes(q) || (u.display_name || '').toLowerCase().includes(q));
    return `<table class="adm-t"><thead><tr><th>Pengguna</th><th>Peran</th><th>Status</th><th>Jadwal</th><th>Arena</th><th>Terakhir aktif</th><th>Aksi</th></tr></thead><tbody>${rows.map((u) => `<tr class="${u.banned ? 'off' : ''}">
      <td><b>${esc(nameOf(u))}</b><br><small>@${esc(u.username)}</small></td><td>${u.role === 'admin' ? '<b class="role-a">Admin</b>' : 'Anggota'}</td><td>${u.banned ? '<span class="bad-t">Nonaktif</span>' : 'Aktif'}</td>
      <td>${u.tasks_done} tugas<br><small>${u.active_days} hari · ${u.rajin} poin</small></td><td>${u.rating}<br><small>${u.wins}/${u.matches} menang · ${u.xp} XP</small></td><td>${ago(u.last_seen)}</td>
      <td class="adm-act">${u.id === me ? '<small class="muted">akun kamu</small>' : `<button class="btn btn-ghost btn-s" data-on="u-role" data-id="${u.id}" data-v="${u.role === 'admin' ? 'member' : 'admin'}">${u.role === 'admin' ? 'Jadikan anggota' : 'Jadikan admin'}</button><button class="btn btn-ghost btn-s" data-on="u-ban" data-id="${u.id}" data-v="${u.banned ? 0 : 1}">${u.banned ? 'Aktifkan' : 'Nonaktifkan'}</button><button class="btn btn-ghost btn-s" data-on="u-pw" data-id="${u.id}">Reset sandi</button><button class="btn btn-ghost btn-s" data-on="u-reset" data-id="${u.id}">Reset progres</button><button class="btn btn-ghost btn-s danger-t" data-on="u-del" data-id="${u.id}">Hapus</button>`}</td></tr>`).join('')}</tbody></table>`;
  }

  /* ------------------------------------------------------------------
     Klik
     ------------------------------------------------------------------ */
  document.addEventListener('input', (e) => { if (e.target.matches('.adm-search')) { admQ = e.target.value; const w = $('.tbl-wrap'); if (w) w.innerHTML = usersTable(); } });
  document.addEventListener('change', (e) => {
    if (e.target.matches('[data-on-change=soal-s]')) {
      const f = e.target.form, s = e.target.value, tkp = s === 'TKP';
      f.querySelector('[name=sub]').innerHTML = A().subsOf(s).filter((x) => s !== 'TIU' || !window.GEN.subs.includes(x) || ['Silogisme', 'Analitis'].includes(x)).map((x) => `<option>${esc(x)}</option>`).join('');
      $$('.soal-ok', f).forEach((x) => (x.hidden = tkp)); $$('.soal-sc', f).forEach((x) => (x.hidden = !tkp));
      const h = $('.soal-hint', f); if (h) h.textContent = tkp ? '— beri skor 1–5 untuk tiap pilihan' : '— tandai yang benar';
    }
  });
  document.addEventListener('click', async (e) => {
    const el = e.target.closest('[data-on]'); if (!el) return;
    const on = el.dataset.on, id = el.dataset.id, v = el.dataset.v, C = CL();
    const adm = $('#v-admin');
    try {
      if (on === 'tab') { authTab = v; renderMasuk($('#v-masuk')); const u = $('.auth-f [name=u]'); if (u) u.focus(); }
      else if (on === 'back') { pendingBack = v; }
      else if (on === 'rank') { rankTab = v; renderPeringkat($('#v-peringkat')); }
      else if (on === 'adm') { admTab = v; renderAdmin(adm); }
      else if (on === 'sync') { await pushNow(); toast(SY.state === 'ok' ? 'Tersimpan di server' : SY.err); }
      else if (on === 'logout' || on === 'switch') {
        const wipe = $('#wipe') && $('#wipe').checked, uid = C.user && C.user.id;
        await pushNow(); await C.logout();
        if (wipe && uid) { try { localStorage.removeItem(keyFor(uid)); } catch (err) { /* abaikan */ } }
        toast(on === 'switch' ? 'Silakan masuk dengan akun lain' : 'Kamu sudah keluar. Sekarang dalam mode tamu.');
        authTab = 'masuk'; location.hash = on === 'switch' ? '#masuk' : '#beranda';
      }
      else if (on === 'u-role') { await C.admin.setRole(id, v); toast('Peran diubah'); renderAdmin(adm); }
      else if (on === 'u-ban') { await C.admin.setBanned(id, v === '1'); toast(v === '1' ? 'Akun dinonaktifkan' : 'Akun diaktifkan lagi'); renderAdmin(adm); }
      else if (on === 'u-pw') {
        const u = usersCache.find((x) => x.id === id);
        const r = await promptDlg(`Reset sandi @${u ? u.username : ''}`, 'Buat kata sandi sementara (minimal 8 karakter), lalu berikan kepada pemilik akun. Ia bisa menggantinya di halaman Akun.', [{ label: 'Kata sandi baru', min: 8 }], 'Reset sandi');
        if (r) { await C.admin.setPassword(id, r[0]); toast('Kata sandi direset'); }
      }
      else if (on === 'u-reset') { const u = usersCache.find((x) => x.id === id); if (await A().ask('Reset progres?', `Semua progres, statistik, XP, dan hasil tanding <b>@${esc(u ? u.username : '')}</b> akan dihapus. Akunnya tetap ada.`, 'Reset progres', 'Batal', true)) { await C.admin.resetProgress(id); toast('Progres direset'); renderAdmin(adm); } }
      else if (on === 'u-del') { const u = usersCache.find((x) => x.id === id); if (await A().ask('Hapus akun?', `Akun <b>@${esc(u ? u.username : '')}</b> beserta seluruh progresnya akan dihapus permanen dan tidak bisa dikembalikan.`, 'Hapus permanen', 'Batal', true)) { await C.admin.deleteUser(id); toast('Akun dihapus'); renderAdmin(adm); } }
      else if (on === 'ann-toggle') { await C.admin.setAnnouncement(+id, { active: v === '1' }); annCache = null; renderAdmin(adm); }
      else if (on === 'ann-del') { if (await A().ask('Hapus pengumuman?', 'Pengumuman ini akan dihapus permanen.', 'Hapus', 'Batal', true)) { await C.admin.deleteAnnouncement(+id); annCache = null; renderAdmin(adm); } }
      else if (on === 'q-toggle') { await C.admin.setQuestion(+id, { active: v === '1' }); reloadCustom(); renderAdmin(adm); }
      else if (on === 'q-del') { if (await A().ask('Hapus soal?', 'Soal tambahan ini akan dihapus permanen.', 'Hapus', 'Batal', true)) { await C.admin.deleteQuestion(+id); reloadCustom(); renderAdmin(adm); } }
    } catch (err) { toast(err.message); }
  });

  /* ------------------------------------------------------------------ */
  const PAGES = { masuk: renderMasuk, akun: renderAkun, peringkat: renderPeringkat, admin: renderAdmin };
  window.ONLINE = {
    render(name, el) { if (!el) return; if (name === 'masuk' && lastRoute !== 'masuk' && !pendingBack) pendingBack = lastRoute && !['masuk', 'akun'].includes(lastRoute) ? '#' + lastRoute : null; PAGES[name](el); },
    summary, weekKey, nameOf, initial, esc, pushNow,
  };
  function boot() {
    // app.js bisa merender rute lebih dulu sebelum file ini dimuat → render ulang halaman online
    const r0 = (location.hash || '#beranda').slice(1);
    if (PAGES[r0] && window.APP) A().render();
    const C = CL(); if (!C) return;
    C.on('auth', (d) => { onAuth(d).then(() => { const r = (location.hash || '#beranda').slice(1); if (['akun', 'peringkat', 'admin', 'arena'].includes(r) || (r === 'masuk' && d.user)) A().render(); }); });
    C.on('profile', paintChip);
    C.on('banned', async () => { toast('Akun ini dinonaktifkan oleh admin.'); await C.logout(); });
    paintChip();
    C.init().then(() => { if ((location.hash || '#beranda') === '#beranda') paintAnnouncements(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
