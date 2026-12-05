/* Latihan SKD CPNS 2026 — logika aplikasi (vanilla JS, tanpa build).
 * Progres disimpan di localStorage browser (kunci: skd-cpns-2026-v1).
 */
(() => {
  'use strict';
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const BANK = window.BANK, GEN = window.GEN, J = window.JADWAL;

  /* ---------- ketentuan resmi (KepmenPANRB 674/2026) ---------- */
  const PG = { TWK: 65, TIU: 80, TKP: 166 };
  const SUBTES = ['TWK', 'TIU', 'TKP'];
  const NAMA = { TWK: 'Tes Wawasan Kebangsaan', TIU: 'Tes Intelegensia Umum', TKP: 'Tes Karakteristik Pribadi' };
  const MODE = {
    full: { label: 'Try out penuh', n: { TWK: 30, TIU: 35, TKP: 45 }, min: 100 },
    mini: { label: 'Try out mini', n: { TWK: 15, TIU: 18, TKP: 22 }, min: 50 },
  };
  // Komposisi 35 soal TIU (estimasi, kisi-kisi KepmenPANRB 674/2026): verbal 10, numerik 15, figural 10.
  // Estimasi cetak biru TWK 30 (empat konsensus 9, bela negara + nasionalisme 10, integritas 5, bahasa 6) dan TKP 45.
  const TWK_W = { 'Pancasila': 2, 'UUD 1945': 3, 'NKRI': 2, 'Bhinneka Tunggal Ika': 2, 'Nasionalisme': 5, 'Bela Negara': 5, 'Integritas': 5, 'Bahasa Indonesia': 6 };
  const TKP_W = { 'Pelayanan Publik': 8, 'Profesionalisme': 8, 'Antiradikalisme': 8, 'Jejaring Kerja': 7, 'Sosial Budaya': 7, 'Adaptasi TIK': 7 };
  const TIU_W = { 'Silogisme': 3, 'Penalaran Induktif': 4, 'Analitis': 3, 'Berhitung': 3, 'Deret Angka': 4, 'Perbandingan Kuantitatif': 4, 'Soal Cerita': 4, 'Figural Serial': 4, 'Figural Analogi': 3, 'Penalaran Matriks': 3 };
  const TIU_GROUP = { Verbal: ['Silogisme', 'Penalaran Induktif', 'Analitis'], Numerik: ['Berhitung', 'Deret Angka', 'Perbandingan Kuantitatif', 'Soal Cerita'], Figural: ['Figural Serial', 'Figural Analogi', 'Penalaran Matriks'] };
  const COLOR = { TWK: 'var(--twk)', TIU: 'var(--tiu)', TKP: 'var(--tkp)' };
  const L = 'ABCDE';
  const DATES = [
    ['27 Nov – 21 Des 2026', 'Pendaftaran di SSCASN', '2026-11-27', '2026-12-21'],
    ['5 – 8 Jan 2027', 'Pengumuman hasil seleksi administrasi', '2027-01-05', '2027-01-08'],
    ['9 – 11 Jan 2027', 'Masa sanggah', '2027-01-09', '2027-01-11'],
    ['27 Jan – 1 Feb 2027', 'Pengumuman jadwal & lokasi SKD', '2027-01-27', '2027-02-01'],
    ['2 – 21 Feb 2027', 'Pelaksanaan SKD', '2027-02-02', '2027-02-21'],
    ['1 – 7 Mar 2027', 'Pengumuman hasil SKD', '2027-03-01', '2027-03-07'],
    ['30 Mar – 6 Apr 2027', 'Pelaksanaan SKB (CAT)', '2027-03-30', '2027-04-06'],
    ['15 – 20 Apr 2027', 'Pengumuman hasil akhir', '2027-04-15', '2027-04-20'],
  ];

  /* ---------- penyimpanan ---------- */
  const KEY0 = 'skd-cpns-2026-v1';
  // Berganti per akun: KEY0 + ':' + id pengguna. Dimulai dari akun terakhir yang aktif agar tidak berkedip.
  let KEY = (() => { try { return (((window.SKD_CONFIG && window.SKD_CONFIG.SUPABASE_URL) || window.SKD_MOCK) && localStorage.getItem('skd-active-key')) || KEY0; } catch (e) { return KEY0; } })();
  const blank = () => ({ done: {}, hist: [], stat: {}, salah: [], pending: null, last: null, act: {}, arena: {} });
  let S = (() => { try { const r = localStorage.getItem(KEY); if (r) return Object.assign(blank(), JSON.parse(r)); } catch (e) { /* abaikan */ } return blank(); })();
  let saveT = 0, warnedStore = false;
  const HOOKS = window.APP_HOOKS = window.APP_HOOKS || { save: [], render: [] };
  function saveNow() {
    S._t = Date.now();
    HOOKS.save.forEach((f) => { try { f(S); } catch (e) { /* abaikan */ } });
    try { localStorage.setItem(KEY, JSON.stringify(S)); }
    catch (e) { if (!warnedStore) { warnedStore = true; toast('Progres tidak bisa disimpan di browser ini (mode privat atau penyimpanan penuh).'); } }
  }
  const save = () => { clearTimeout(saveT); saveT = setTimeout(saveNow, 120); };

  /* ---------- utilitas ---------- */
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const md = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\n/g, '<br>');
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const pad = (n) => String(n).padStart(2, '0');
  const todayStr = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
  const parseD = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const diffDays = (a, b) => Math.round((parseD(b) - parseD(a)) / 864e5);
  const HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  const BLN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  const BLN_L = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  const fDate = (s, long) => { const d = parseD(s); return long ? `${HARI[d.getDay()]}, ${d.getDate()} ${BLN_L[d.getMonth()]} ${d.getFullYear()}` : `${d.getDate()} ${BLN[d.getMonth()]}`; };
  const fTime = (t) => { const d = new Date(t); return `${d.getDate()} ${BLN[d.getMonth()]} ${d.getFullYear()}, ${pad(d.getHours())}.${pad(d.getMinutes())}`; };
  const mmss = (ms) => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${pad(Math.floor(s / 60))}:${pad(s % 60)}`; };
  const num = (n) => Number(n).toLocaleString('id-ID', { maximumFractionDigits: 1 });
  const uniq = (a) => [...new Set(a)];
  const andList = (a) => (a.length < 2 ? a.join('') : a.length === 2 ? `${a[0]} dan ${a[1]}` : `${a.slice(0, -1).join(', ')}, dan ${a[a.length - 1]}`);
  function quotas(n, w) {
    const ks = Object.keys(w).filter((k) => w[k] > 0), tot = ks.reduce((s, k) => s + w[k], 0), out = {};
    let used = 0;
    const raw = ks.map((k) => { const v = (n * w[k]) / tot; out[k] = Math.floor(v); used += out[k]; return { k, r: v - Math.floor(v) }; });
    raw.sort((a, b) => b.r - a.r);
    for (let i = 0; used < n && raw.length; i = (i + 1) % raw.length) { out[raw[i].k]++; used++; }
    return out;
  }
  let toastT = 0;
  function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 3200); }
  function ask(title, body, ok = 'Ya, lanjutkan', cancel = 'Batal', danger = false) {
    const dlg = $('#dlg');
    dlg.innerHTML = `<form method="dialog"><h3>${esc(title)}</h3><p class="muted">${body}</p><div class="row">${cancel ? `<button class="btn btn-ghost" value="no">${esc(cancel)}</button>` : ''}<button class="btn ${danger ? 'btn-danger' : ''}" value="ok" autofocus>${esc(ok)}</button></div></form>`;
    return new Promise((res) => {
      dlg.addEventListener('close', () => res(dlg.returnValue === 'ok'), { once: true });
      dlg.returnValue = ''; dlg.showModal();
    });
  }
  async function copyText(txt) {
    try { await navigator.clipboard.writeText(txt); toast('Tersalin ke papan klip'); }
    catch (e) {
      const ta = document.createElement('textarea'); ta.value = txt; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); toast('Tersalin ke papan klip'); } catch (e2) { toast('Gagal menyalin'); }
      ta.remove();
    }
  }

  /* ---------- ikon, sapaan, streak, perayaan ---------- */
  const IC = {
    flag: '<path d="M5 21V4"/><path d="M5 4h11.5l-2.2 4 2.2 4H5"/>',
    bulb: '<path d="M9.5 18h5M10.5 21h3"/><path d="M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.3 1.1 2.2h5c0-.9.4-1.6 1.1-2.2A6 6 0 0 0 12 3z"/>',
    heart: '<path d="M12 20s-7.5-4.6-7.5-10.2A4.2 4.2 0 0 1 12 7.3a4.2 4.2 0 0 1 7.5 2.5C19.5 15.4 12 20 12 20z"/>',
    fire: '<path d="M12 3c.8 2.8 4.8 4.6 4.8 9.6a4.8 4.8 0 0 1-9.6 0c0-2.1 1-3.6 2.1-4.6.2 1.6.9 2.6 1.9 3 0-3-1-5.6.8-8z"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    x: '<path d="M7 7l10 10M17 7 7 17"/>',
    copy: '<rect x="8.5" y="8.5" width="11" height="11" rx="2.5"/><path d="M15.5 8.5V6a1.5 1.5 0 0 0-1.5-1.5H6A1.5 1.5 0 0 0 4.5 6v8A1.5 1.5 0 0 0 6 15.5h2.5"/>',
    timer: '<circle cx="12" cy="13.5" r="7.5"/><path d="M12 9.5v4l2.5 2M9.5 2.5h5"/>',
    cal: '<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8.5 3v4M15.5 3v4"/>',
  };
  const ico = (k) => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${IC[k]}</svg>`;
  IC.play = '<path d="M8 5.5v13l10.5-6.5z"/>';
  IC.game = '<rect x="2.5" y="7" width="19" height="11" rx="5.5"/><path d="M7.5 10.5v4M5.5 12.5h4"/><circle cx="15.5" cy="11.5" r="1"/><circle cx="17.5" cy="13.5" r="1"/>';
  const SUBJ_IC = { TWK: 'flag', TIU: 'bulb', TKP: 'heart' };
  const SOFT = { TWK: 'var(--twk-soft)', TIU: 'var(--tiu-soft)', TKP: 'var(--tkp-soft)' };
  const pickOne = (a) => a[Math.floor(Math.random() * a.length)];
  function greeting() { const h = new Date().getHours(); return h < 11 ? 'Selamat pagi' : h < 15 ? 'Selamat siang' : h < 18 ? 'Selamat sore' : 'Selamat malam'; }
  function markActive() { const d = todayStr(); S.act = S.act || {}; S.act[d] = (S.act[d] || 0) + 1; }
  function streak() {
    const act = S.act || {}; const d = new Date(); let n = 0;
    const key = (x) => `${x.getFullYear()}-${pad(x.getMonth() + 1)}-${pad(x.getDate())}`;
    if (!act[key(d)]) d.setDate(d.getDate() - 1); // hari ini belum belajar: streak kemarin masih dihitung
    while (act[key(d)]) { n++; d.setDate(d.getDate() - 1); }
    return { n, today: !!act[todayStr()] };
  }
  function updateStreak() {
    const el = $('#streak'); if (!el) return;
    const st = streak();
    el.querySelector('span').textContent = st.n;
    el.classList.toggle('is-cold', !st.today);
    el.title = st.n ? `${st.n} hari belajar beruntun` : 'Mulai belajar hari ini untuk memulai streak';
  }
  function confetti() {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const box = document.createElement('div'); box.className = 'confetti'; box.setAttribute('aria-hidden', 'true');
    const cols = ['#ffe14d', '#f03e5a', '#3355ff', '#0f9d63', '#e8780c', '#ffffff'];
    box.innerHTML = Array.from({ length: 90 }, () => `<i style="left:${Math.random() * 100}%;background:${pickOne(cols)};--x:${(Math.random() - 0.5) * 240}px;--r:${Math.random() * 720 - 360}deg;--d:${1.6 + Math.random() * 1.6}s;animation-delay:${Math.random() * 0.35}s;${Math.random() < 0.3 ? 'border-radius:50%;width:10px;height:10px;' : ''}"></i>`).join('');
    document.body.appendChild(box); setTimeout(() => box.remove(), 3800);
  }
  const CHEER_OK = ['Mantap, benar!', 'Tepat sekali!', 'Keren, jawabanmu benar!', 'Benar, pertahankan!', 'Nah, itu dia!'];
  const CHEER_NO = ['Belum tepat, tidak apa-apa.', 'Hampir! Cek pembahasannya, ya.', 'Belum benar. Pelajari alasannya di bawah.', 'Salah sekali, paham selamanya.'];

  /* ---------- soal ---------- */
  function prep(q, s) {
    let o = s === 'TKP'
      ? q.o.map(([t, sc]) => ({ t, sc }))
      : q.o.map((x, i) => Object.assign(typeof x === 'string' ? { t: x } : { fig: x.fig }, { ok: i === q.a }));
    if (!q.fixed) o = shuffle(o);
    return { id: q.id, s, sub: q.sub, q: q.q, fig: q.fig || null, o, p: q.p, fixed: !!q.fixed, anim: q.anim || null };
  }
  const bySub = (arr) => arr.reduce((m, q) => ((m[q.sub] = m[q.sub] || []).push(q), m), {});
  let builtinOnly = false;
  const bankOf = (s) => (builtinOnly ? BANK[s].filter((q) => !q.custom) : BANK[s]);
  function withBuiltin(fn) { const b = builtinOnly; builtinOnly = true; try { return fn(); } finally { builtinOnly = b; } }
  function setCustom(list) {
    ['TWK', 'TIU', 'TKP'].forEach((k) => { BANK[k] = BANK[k].filter((q) => !q.custom); });
    (list || []).forEach((q) => { if (BANK[q.s]) BANK[q.s].push(Object.assign({}, q, { custom: true })); });
  }
  const subsOf = (s) => (s === 'TIU' ? Object.keys(TIU_W) : uniq(bankOf(s).map((q) => q.sub)));
  const isGen = (sub) => GEN.subs.includes(sub);
  // Sub-materi yang punya bank soal dan generator: kira-kira separuh dari bank, sisanya dibuat baru.
  function mixTIU(sub, k) {
    const bank = shuffle(bankOf('TIU').filter((q) => q.sub === sub)), nb = isGen(sub) ? Math.min(bank.length, Math.ceil(k / 2)) : Math.min(bank.length, k);
    const out = bank.slice(0, nb).map((q) => prep(q, 'TIU'));
    while (out.length < k && isGen(sub)) out.push(prep(GEN.make(sub), 'TIU'));
    return shuffle(out);
  }
  function stratified(s, n) {
    if (s === 'TIU') {
      const qt = quotas(n, TIU_W), out = [];
      for (const sub of Object.keys(TIU_W)) {
        out.push(...mixTIU(sub, qt[sub] || 0));
      }
      return out;
    }
    const g = bySub(bankOf(s)), w = {}, W = s === 'TWK' ? TWK_W : TKP_W;
    Object.keys(g).forEach((k) => (w[k] = W[k] || 1));
    const qt = quotas(Math.min(n, bankOf(s).length), w), out = [];
    Object.keys(g).forEach((k) => out.push(...shuffle(g[k]).slice(0, qt[k]).map((q) => prep(q, s))));
    return shuffle(out);
  }
  function draw(s, sub, n) {
    if (s === 'TIU' && sub && isGen(sub)) return mixTIU(sub, n);
    if (sub) return shuffle(bankOf(s).filter((q) => q.sub === sub)).slice(0, n).map((q) => prep(q, s));
    return stratified(s, n);
  }
  const scoreOf = (q, a) => (a == null ? 0 : q.s === 'TKP' ? q.o[a].sc : q.o[a].ok ? 5 : 0);
  const bestIdx = (q) => q.o.findIndex((o) => (q.s === 'TKP' ? o.sc === 5 : o.ok));
  const isWrong = (q, a) => (q.s === 'TKP' ? scoreOf(q, a) < 4 : scoreOf(q, a) < 5);
  function track(q, a) {
    const k = `${q.s}|${q.sub}`, st = S.stat[k] || (S.stat[k] = [0, 0, 0]);
    st[0] += scoreOf(q, a); st[1] += 5; st[2]++;
    if (a != null) markActive();
    if (isWrong(q, a)) { S.salah = S.salah.filter((x) => x.id !== q.id); S.salah.push(q); if (S.salah.length > 200) S.salah.splice(0, S.salah.length - 200); }
  }

  function figHTML(fig) {
    if (!fig) return '';
    const t = (sp) => `<div class="fig-tile${sp ? '' : ' is-q'}">${GEN.svg(sp)}</div>`;
    if (fig.type === 'seq') return `<div class="fig-seq">${fig.items.map(t).join('')}</div>`;
    if (fig.type === 'mat') return `<div class="fig-mat">${fig.items.map(t).join('')}</div>`;
    if (fig.type === 'mat2') return `<div class="fig-mat fig-mat2">${fig.items.map(t).join('')}</div>`;
    const [a, b, c] = fig.items;
    return `<div class="fig-ana">${t(a)}<span class="fig-arrow" aria-hidden="true">→</span>${t(b)}<span class="fig-sep" aria-label="sebagaimana">::</span>${t(c)}<span class="fig-arrow" aria-hidden="true">→</span>${t(null)}</div>`;
  }
  const optInner = (o) => (o.fig ? `<span class="opt-fig">${GEN.svg(o.fig)}</span>` : `<span class="opt-t">${md(o.t)}</span>`);
  // mode: 'answer' (belum dijawab), 'exam', 'reveal'
  function optsHTML(q, pick, mode) {
    return `<div class="opts" role="group" aria-label="Pilihan jawaban">${q.o.map((o, i) => {
      let cls = '', sc = '';
      if (mode === 'exam' && pick === i) cls = ' is-pick';
      if (mode === 'reveal') {
        if (q.s === 'TKP') { sc = `<span class="opt-sc" data-v="${o.sc}">skor ${o.sc}</span>`; if (pick === i) cls = o.sc >= 4 ? ' is-ok' : ' is-bad'; else if (o.sc === 5) cls = ' is-ok'; }
        else { if (o.ok) cls = ' is-ok'; else if (pick === i) cls = ' is-bad'; }
        if (pick === i) sc += `<span class="opt-sc you">pilihanmu</span>`;
      }
      return `<button class="opt${cls}" data-opt="${i}" ${mode === 'reveal' ? 'disabled' : ''} aria-pressed="${pick === i}"><span class="opt-l">${L[i]}</span>${optInner(o)}<span>${sc}</span></button>`;
    }).join('')}</div>`;
  }
  function feedbackHTML(q, pick) {
    const sc = scoreOf(q, pick), bi = bestIdx(q);
    let cls, v;
    if (q.s === 'TKP') { cls = sc >= 4 ? 'ok' : 'bad'; v = pick == null ? 'Tidak dijawab, skor 0' : sc === 5 ? 'Pilihan terbaik! Skor 5' : sc === 4 ? 'Bagus, skor 4. Ada yang lebih tepat.' : `Skor ${sc}. Lihat pilihan bernilai 5.`; }
    else { cls = sc ? 'ok' : 'bad'; v = pick == null ? 'Tidak dijawab, 0 poin' : sc ? `${pickOne(CHEER_OK)} +5` : pickOne(CHEER_NO); }
    const kunci = q.s === 'TKP' ? `Jawaban bernilai 5: <b>${L[bi]}</b>` : `Jawaban benar: <b>${L[bi]}</b>`;
    return `<div class="feedback ${cls}"><div class="verdict"><span class="badge">${ico(cls === 'ok' ? 'check' : 'x')}</span>${v}</div><p class="kunci">${kunci}</p><p class="pemb">${md(q.p)}</p>${animBtn(q)}</div>`;
  }
  // Animasi pembahasan (anim.js). Hanya muncul di pembahasan, tidak pernah saat try out berjalan.
  const AQ = new Map(); let aqN = 0;
  function animBtn(q) {
    if (!window.ANIM || !window.ANIM.has(q)) return '';
    const k = 'aq' + ++aqN; AQ.set(k, q); if (AQ.size > 300) AQ.delete(AQ.keys().next().value);
    return `<div class="anim-wrap"><button class="btn btn-s anim-btn" data-act="anim" data-aq="${k}">${ico('play')}Lihat animasi pembahasan</button><div class="anim-box" hidden></div></div>`;
  }
  function qBody(q, no, total, extra = '') {
    return `<div class="qmeta"><span class="qno">Soal ${no}${total ? ` dari ${total}` : ''}</span><span class="tag tag-${q.s}">${q.s}</span><span>${esc(q.sub)}</span>${extra}</div>
      <div class="qtext">${md(q.q)}</div>${figHTML(q.fig)}`;
  }

  /* ---------- peta 110 kotak ---------- */
  function cellsHTML(res) {
    const n = res ? MODE[res.mode].n : MODE.full.n;
    let idx = 0;
    return SUBTES.map((s) => {
      const items = [];
      for (let i = 0; i < n[s]; i++, idx++) {
        let c = '';
        if (res) {
          const q = res.qs[idx], a = res.ans[idx], sc = scoreOf(q, a);
          c = a == null ? 'c-empty' : s === 'TKP' ? (sc === 5 ? 'c-ok' : sc === 4 ? 'c-ok2' : sc === 3 ? 'c-mid' : 'c-bad') : sc ? 'c-ok' : 'c-bad';
        }
        items.push(`<i class="${c}" title="${s} no. ${idx + 1}"></i>`);
      }
      const right = res ? `${res.sc[s]} / ${n[s] * 5}` : `PG ${PG[s]} · maks ${n[s] * 5}`;
      return `<div class="cells-grp"><div class="cells-lab"><span><b>${s}</b> · ${n[s]} soal</span><span>${right}</span></div><div class="cells-grid" data-s="${s}">${items.join('')}</div></div>`;
    }).join('');
  }
  const cellsLegend = (res) => (res
    ? `<div class="legend"><span><i style="background:var(--ok)"></i>Benar / skor 5</span><span><i style="background:color-mix(in srgb,var(--ok) 55%,var(--card))"></i>Skor 4</span><span><i style="background:var(--hl)"></i>Skor 3</span><span><i style="background:var(--bad)"></i>Salah / skor ≤2</span><span><i style="border:1px dashed var(--line-2)"></i>Kosong</span></div>`
    : `<div class="legend"><span><i style="background:var(--twk-soft)"></i>TWK · benar 5, salah 0</span><span><i style="background:var(--tiu-soft)"></i>TIU · benar 5, salah 0</span><span><i style="background:var(--tkp-soft)"></i>TKP · skor 1–5</span></div>`);

  function pgBars(sc, mode) {
    const m = MODE[mode];
    return `<div class="pgbars">${SUBTES.map((s) => {
      const max = m.n[s] * 5, pg = mode === 'full' ? PG[s] : Math.ceil((PG[s] * m.n[s]) / MODE.full.n[s]), ok = sc[s] >= pg;
      return `<div class="pgbar"><div class="pgbar-top"><b>${s}</b><span><b>${sc[s]}</b> / ${max}</span></div>
        <div class="track" role="img" aria-label="${s} ${sc[s]} dari ${max}, ambang ${pg}"><span class="fill" style="width:${(sc[s] / max) * 100}%;--c:${COLOR[s]}"></span><i class="mark" style="left:${(pg / max) * 100}%"></i></div>
        <small class="${ok ? 'ok' : 'bad'}">${ok ? '✓ Memenuhi' : '✗ Belum memenuhi'} ambang ${pg}${mode === 'mini' ? ' (setara proporsional)' : ''}</small></div>`;
    }).join('')}</div>`;
  }

  /* ---------- jadwal helpers ---------- */
  const dayOf = (d) => J.days.find((x) => x.date === d);
  const goLabel = { latihan: 'Latihan', tryout: 'Mulai', salah: 'Ulangi', stat: 'Lihat', url: 'Buka' };
  function taskHTML(t) {
    const done = !!S.done[t.id];
    let act = '';
    if (t.go) act = t.go.t === 'url'
      ? `<a class="btn btn-ghost btn-s" href="${esc(t.go.u)}" target="_blank" rel="noopener">Buka ↗</a>`
      : `<button class="btn btn-ghost btn-s" data-go="${esc(JSON.stringify(t.go))}">${goLabel[t.go.t]}</button>`;
    return `<li class="task${done ? ' is-done' : ''}">
      <label class="task-chk"><input type="checkbox" data-task="${t.id}" ${done ? 'checked' : ''} aria-label="Tandai selesai: ${esc(t.txt)}"><span class="tick"></span></label>
      <div class="task-body"><span class="tag tag-${t.tag}">${t.tag}</span><span class="task-txt">${esc(t.txt)}</span>
      ${t.min || t.ref ? `<span class="task-meta">${t.min ? `sekitar ${t.min} menit` : ''}${t.min && t.ref ? ', ' : ''}${t.ref ? `bacaan: <a href="${esc(t.ref.u)}" target="_blank" rel="noopener">${esc(t.ref.l)}</a>` : ''}</span>` : ''}</div>${act}</li>`;
  }
  const doneCount = (d) => d.tasks.filter((t) => S.done[t.id]).length;
  function planDayForToday() {
    const t = todayStr();
    if (t < J.start) return { d: J.days[0], note: `Jadwal dimulai ${fDate(J.start, true)}. Ini rencana hari pertama.` };
    if (t > J.end) return { d: null, note: 'Jadwal persiapan sudah selesai. Lanjutkan try out selang sehari sampai sesi SKD-mu.' };
    return { d: dayOf(t), note: '' };
  }

  /* =================== BERANDA =================== */
  function renderBeranda() {
    const t = todayStr(), toSkd = diffDays(t, J.skd.start);
    const pd = planDayForToday(), last = S.last, lastFull = last && last.mode === 'full' ? last : null;
    const done = pd.d ? doneCount(pd.d) : 0, tot = pd.d ? pd.d.tasks.length : 0, mins = pd.d ? pd.d.tasks.reduce((s, x) => s + (x.min || 0), 0) : 0;
    const dayNo = pd.d ? J.days.indexOf(pd.d) + 1 : 0;
    const acc = (s) => { let a = 0, b = 0; Object.entries(S.stat).forEach(([k, v]) => { if (k.startsWith(s + '|')) { a += v[0]; b += v[1]; } }); return b ? Math.round((a / b) * 100) : null; };
    const st = streak(), salahN = S.salah.length;
    let lead;
    if (t < J.start) lead = `Jadwal belajarmu mulai besok, <b>${fDate(J.start, true)}</b>. Ini intip dulu to-do hari pertama.`;
    else if (toSkd > 0) lead = `Hari ke-${dayNo} dari ${J.days.length} hari persiapan. SKD dimulai ${fDate(J.skd.start)} 2027, tinggal <b>${toSkd} hari</b> lagi.`;
    else if (t <= J.skd.end) lead = 'Periode SKD sedang berlangsung. Semoga lancar, kamu sudah berlatih keras!';
    else lead = 'Periode SKD 2026 sudah selesai. Semoga hasilnya sesuai harapan!';
    const C = 2 * Math.PI * 40, frac = tot ? done / tot : 0;
    const ringMsg = !tot ? 'Tidak ada tugas hari ini.' : done === tot ? 'Semua beres. Istirahat juga penting!' : done ? `Tinggal ${tot - done} lagi, kamu pasti bisa.` : 'Yuk mulai dari tugas pertama.';
    $('#v-beranda').innerHTML = `<div class="wrap">
      <section class="golden hello" aria-labelledby="h-hello">
        <div>
          <h1 id="h-hello">${greeting()}, pejuang NIP!</h1>
          <p class="lead">${lead}</p>
          <div class="note-card">
            <div class="note-h"><h2>To-do hari ini</h2>${pd.d ? `<span class="date-chip">${ico('cal')}${fDate(pd.d.date)}${pd.d.label ? `, ${esc(pd.d.label)}` : ''}</span>` : ''}</div>
            ${pd.d ? `<ul class="tasks">${pd.d.tasks.map(taskHTML).join('')}</ul>
            <div class="note-foot"><span class="small muted">Sekitar ${mins} menit belajar hari ini</span><div class="row"><button class="btn btn-ghost btn-s" data-act="copy-today">${ico('copy')}Salin</button><a class="btn btn-ghost btn-s" href="#jadwal">${ico('cal')}Jadwal lengkap</a></div></div>`
              : `<div class="empty">${esc(pd.note)}<br><a class="btn btn-s" href="#latihan">Latihan bebas</a></div>`}
          </div>
        </div>
        <aside class="side">
          <section class="card ringcard" aria-label="Progres hari ini">
            <svg class="ring" viewBox="0 0 100 100" role="img" aria-label="${done} dari ${tot} tugas selesai"><circle class="bg" cx="50" cy="50" r="40"/><circle class="fg" cx="50" cy="50" r="40" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - frac)}"/><text x="50" y="58" text-anchor="middle">${done}/${tot}</text></svg>
            <div><h3>Progres hari ini</h3><p>${ringMsg}</p></div>
          </section>
          <div class="minis">
            <div class="mini fire"><b>${ico('fire')}${st.n}</b><span>${st.n ? 'hari belajar beruntun' : 'mulai streak hari ini'}</span></div>
            <div class="mini days"><b>${Math.max(0, toSkd)}</b><span>hari menuju SKD</span></div>
          </div>
          <section class="card"><h3>Skor vs passing grade</h3>
            ${last ? pgBars(last.sc, last.mode) + `<p class="small muted" style="margin:var(--sp1) 0 0">Dari ${MODE[last.mode].label.toLowerCase()} terakhir. Garis hitam = ambang batas.</p>`
              : `<p class="small muted">Ambang 2026: TWK 65, TIU 80, TKP 166. Ketiganya harus terpenuhi. Coba try out pertama untuk tahu posisimu sekarang.</p><button class="btn btn-s" data-act="tryout-full">Ukur nilai awal</button>`}
          </section>
        </aside>
      </section>
      <section aria-labelledby="h-quick"><h2 id="h-quick" style="margin-bottom:var(--sp1)">Latihan cepat 10 soal</h2>
        <div class="subjects">${SUBTES.map((s) => { const a = acc(s); return `<div class="subj s-${s}"><span class="subj-ico">${ico(SUBJ_IC[s])}</span><h3>${NAMA[s]}</h3>
          <p>${s === 'TWK' ? `${BANK.TWK.length} soal tentang Pancasila, UUD, NKRI, nasionalisme, integritas, bela negara, dan bahasa Indonesia.` : s === 'TIU' ? `${BANK.TIU.length} soal logika, ditambah soal hitungan dan gambar yang selalu baru.` : `${BANK.TKP.length} soal situasi kerja ASN dengan skor 1 sampai 5 di tiap pilihan.`}</p>
          <div class="meter"><div class="progress"><span style="width:${a || 0}%"></span></div><b>${a == null ? 'Belum dicoba' : a + '%'}</b></div>
          <button class="btn btn-s btn-c" data-go='${esc(JSON.stringify({ t: 'latihan', s, sub: '', n: 10 }))}'>Mulai latihan ${s}</button></div>`; }).join('')}</div>
        ${salahN ? `<p style="margin-top:var(--sp2)"><button class="btn btn-gold" data-go='{"t":"salah"}'>Ulangi ${salahN} soal yang pernah salah</button></p>` : ''}
      </section>
      <div class="golden">
        <figure class="card hero-fig">
          <figcaption><b>${lastFull ? `Try out terakhir: ${lastFull.tot} dari 550` : 'Peta 110 soal SKD'}</b><span class="small muted">${lastFull ? fTime(lastFull.t) : '100 menit di komputer CAT'}</span></figcaption>
          ${cellsHTML(lastFull)}${cellsLegend(lastFull)}
          ${lastFull ? '' : '<p class="small muted" style="margin:var(--sp1) 0 0">Setelah try out penuh, kotak-kotak ini akan berwarna sesuai jawabanmu.</p>'}
        </figure>
        <section class="card tint-purple"><h3>Tanggal penting</h3><ul class="dates">${DATES.map(([d, l, a, b]) => `<li class="${t >= a && t <= b ? 'is-now' : ''}"><b>${d}</b><span>${esc(l)}</span></li>`).join('')}</ul>
          <p class="small muted" style="margin:var(--sp0) 0 0">Sumber: Surat Kepala BKN No. 7758/B-KS.04.01/SD/K/2026. Jadwal dapat berubah, pantau SSCASN.</p></section>
      </div>
    </div>`;
  }

  /* =================== LATIHAN =================== */
  let P = null; // sesi latihan aktif
  const setup = { s: 'TWK', sub: '', n: 10 };
  function startPractice(s, sub, n) {
    const qs = draw(s, sub, n);
    if (!qs.length) { toast('Belum ada soal untuk materi ini.'); return; }
    P = { mode: 'normal', title: sub || `${s} campuran`, qs, i: 0, ans: [], picked: false, cfg: { s, sub, n } };
    location.hash = '#latihan'; render();
  }
  function startSalah(n = 15) {
    if (!S.salah.length) { toast('Belum ada soal yang salah. Kerjakan latihan atau try out dulu.'); return; }
    const qs = shuffle(S.salah).slice(0, n).map((q) => ({ ...q, o: q.fixed ? q.o : shuffle(q.o) }));
    P = { mode: 'salah', title: 'Ulangi soal yang salah', qs, i: 0, ans: [], picked: false };
    location.hash = '#latihan'; render();
  }
  function renderLatihan() {
    const v = $('#v-latihan');
    if (P) { v.innerHTML = `<div class="wrap">${P.i >= P.qs.length ? practiceSummary() : practiceQ()}</div>`; return; }
    const subs = subsOf(setup.s), count = (sub) => (setup.s === 'TIU' && isGen(sub) ? '∞' : BANK[setup.s].filter((q) => q.sub === sub).length);
    const chip = (sub, label) => `<button class="chip" data-act="set-sub" data-v="${esc(sub)}" aria-pressed="${setup.sub === sub}">${esc(label || sub)}${sub ? ` <small>${count(sub)}</small>` : ''}</button>`;
    const chips = setup.s === 'TIU'
      ? `${chip('', 'Campuran')}${Object.entries(TIU_GROUP).map(([g, arr]) => `<div style="width:100%" class="small muted">${g}</div>${arr.map((x) => chip(x)).join('')}`).join('')}`
      : chip('', 'Campuran') + subs.map((x) => chip(x)).join('');
    const accRows = subs.map((sub) => { const st = S.stat[`${setup.s}|${sub}`]; const p = st ? Math.round((st[0] / st[1]) * 100) : null; return `<div class="acc-row"><span>${esc(sub)}</span><div class="progress"><span style="width:${p || 0}%"></span></div><b>${p == null ? '—' : p + '%'}</b><span class="muted">${st ? st[2] + ' soal' : ''}</span></div>`; }).join('');
    const info = {
      TWK: 'Benar 5, salah/kosong 0. Di SKD ada 30 soal dengan ambang 65 (minimal 13 benar).',
      TIU: 'Benar 5, salah/kosong 0. Di SKD ada 35 soal dengan ambang 80 (minimal 16 benar). Soal numerik & figural di sini dibuat otomatis sehingga selalu baru.',
      TKP: 'Setiap pilihan bernilai 1–5, kosong 0. Di SKD ada 45 soal dengan ambang 166 (rata-rata ±3,7 per soal). Jangan ada yang dikosongkan.',
    }[setup.s];
    v.innerHTML = `<div class="wrap">
      <div class="page-h"><h1>Mau latihan apa?</h1><p class="sub">Pilih subtes dan materi. Setiap jawaban langsung dibahas.</p></div>
      <div class="golden">
        <section class="card">
          <div class="field"><span class="label">Subtes</span><div class="seg" role="group" aria-label="Pilih subtes">${SUBTES.map((s) => `<button data-act="set-s" data-v="${s}" aria-pressed="${setup.s === s}">${s}</button>`).join('')}</div></div>
          <div class="field"><span class="label">Materi</span><div class="row">${chips}</div></div>
          <div class="field"><span class="label">Jumlah soal</span><div class="seg" role="group" aria-label="Jumlah soal">${[5, 10, 20, 30].map((n) => `<button data-act="set-n" data-v="${n}" aria-pressed="${setup.n === n}">${n}</button>`).join('')}</div></div>
          <div class="row" style="margin-top:var(--sp2)"><button class="btn" data-act="start-practice">Mulai latihan</button>${S.salah.length ? `<button class="btn btn-gold" data-go='{"t":"salah"}'>Ulangi ${S.salah.length} soal salah</button>` : ''}</div>
        </section>
        <aside class="card setup-side s-${setup.s}"><h3>${NAMA[setup.s]}</h3><p class="small muted">${info}</p><span class="label">Akurasimu per materi</span><div class="acc">${accRows}</div></aside>
      </div></div>`;
  }
  function practiceQ() {
    const q = P.qs[P.i], a = P.ans[P.i], answered = P.picked;
    const doneN = P.picked ? P.i + 1 : P.i;
    const okN = P.qs.slice(0, doneN).filter((x, i) => !isWrong(x, P.ans[i])).length;
    const scoreNow = P.qs.slice(0, doneN).reduce((t, x, i) => t + scoreOf(x, P.ans[i]), 0);
    const dots = P.qs.map((x, i) => {
      let c = '';
      if (i < doneN) { const sc = scoreOf(x, P.ans[i]); c = x.s === 'TKP' ? (sc >= 4 ? 'ok' : sc === 3 ? 'mid' : 'bad') : sc ? 'ok' : 'bad'; }
      if (i === P.i) c += ' cur';
      return `<span class="${c}">${i + 1}</span>`;
    }).join('');
    return `<div class="sess">
      <div class="sess-head"><button class="btn btn-ghost btn-s" data-act="quit-practice">Keluar</button><div class="progress" aria-hidden="true"><span style="width:${(doneN / P.qs.length) * 100}%"></span></div><span class="small muted">${doneN} dari ${P.qs.length}</span></div>
      <div class="sess-grid">
        <div>
          <article class="qcard">${qBody(q, P.i + 1, P.qs.length)}${optsHTML(q, a, answered ? 'reveal' : 'answer')}${answered ? feedbackHTML(q, a) : ''}</article>
          <div class="sess-foot">${answered ? `<button class="btn" data-act="next-practice" id="btn-next">${P.i + 1 < P.qs.length ? 'Lanjut ke soal berikutnya' : 'Lihat hasil latihan'}</button>` : `<span class="hint">Pilih satu jawaban (atau tekan A–E). Pembahasannya langsung muncul.</span>`}</div>
        </div>
        <aside class="card sess-side" aria-label="Progres latihan">
          <h3>${esc(P.title)}</h3>
          <p class="small muted">${P.mode === 'salah' ? 'Soal yang dijawab benar akan dihapus dari daftar soal salah.' : 'Warna kotak menunjukkan hasil tiap soal.'}</p>
          <div class="pdots">${dots}</div>
          <div class="kpis"><div class="kpi"><b>${okN}/${doneN}</b><span>${q.s === 'TKP' ? 'bernilai ≥ 4' : 'jawaban benar'}</span></div><div class="kpi"><b>${scoreNow}</b><span>skor sementara</span></div></div>
          <ul class="tips"><li>Tekan A–E untuk memilih jawaban.</li><li>Tekan Enter untuk lanjut setelah membaca pembahasan.</li>${q.s === 'TKP' ? '<li>Di TKP, pilih sikap yang solutif, taat aturan, dan mengutamakan kepentingan publik.</li>' : q.s === 'TIU' ? '<li>Di TIU, salah tidak mengurangi nilai. Jangan biarkan kosong saat ujian.</li>' : '<li>Di TWK, perhatikan kata BUKAN dan KECUALI di soal.</li>'}</ul>
        </aside>
      </div>
    </div>`;
  }
  function practiceSummary() {
    const n = P.qs.length, sum = P.qs.reduce((s, q, i) => s + scoreOf(q, P.ans[i]), 0), max = n * 5;
    const right = P.qs.filter((q, i) => !isWrong(q, P.ans[i])).length;
    return `<div class="sess sess-summary">
      <div class="page-h"><h1>${right / n >= 0.8 ? 'Luar biasa!' : right / n >= 0.6 ? 'Bagus, tinggal sedikit lagi!' : 'Tetap semangat!'}</h1><p class="sub">${esc(P.title)}: ${right / n >= 0.8 ? 'kamu sudah menguasai materi ini.' : right / n >= 0.6 ? 'ulangi soal yang salah supaya makin mantap.' : 'baca pembahasannya pelan-pelan, lalu coba lagi.'}</p></div>
      <div class="score-hero"><div class="summary-big">${sum}<small> / ${max}</small></div><span class="status ${right / n >= 0.7 ? 'ok' : 'bad'}">${right} dari ${n} ${P.qs[0].s === 'TKP' ? 'bernilai ≥ 4' : 'benar'}</span></div>
      <div class="row" style="margin-bottom:var(--sp2)"><button class="btn" data-act="again-practice">Latihan lagi</button>${S.salah.length ? `<button class="btn btn-gold" data-go='{"t":"salah"}'>Ulangi soal salah</button>` : ''}<button class="btn btn-ghost" data-act="quit-practice">Selesai</button></div>
      <div class="revlist">${P.qs.map((q, i) => revItem(q, P.ans[i], i + 1)).join('')}</div></div>`;
  }
  function revItem(q, a, no, flag) {
    const sc = scoreOf(q, a), dot = a == null ? 'empty' : q.s === 'TKP' ? (sc >= 4 ? 'ok' : sc === 3 ? 'mid' : 'bad') : sc ? 'ok' : 'bad';
    const plain = q.q.replace(/\*\*/g, '').split('\n').filter(Boolean).pop();
    return `<details class="rev"><summary><span class="dot ${dot}">${no}</span><span class="rev-q">${esc(plain)}</span><span class="small muted">${flag ? '⚑ ragu · ' : ''}${q.s === 'TKP' ? `skor ${sc}` : sc ? '+5' : '0'}</span></summary>
      <div class="rev-body">${qBody(q, no, 0)}${optsHTML(q, a, 'reveal')}${feedbackHTML(q, a)}</div></details>`;
  }
  let cheered = null;
  function pickPractice(i) {
    if (!P || P.picked || P.i >= P.qs.length) return;
    const q = P.qs[P.i]; P.ans[P.i] = i; P.picked = true;
    track(q, i);
    if (P.mode === 'salah' && !isWrong(q, i)) S.salah = S.salah.filter((x) => x.id !== q.id);
    save(); renderLatihan();
    const nb = $('#btn-next'); if (nb) nb.focus({ preventScroll: true });
  }

  function celebratePractice() {
    if (!P || P.i < P.qs.length || cheered === P) return;
    cheered = P;
    const right = P.qs.filter((q, i) => !isWrong(q, P.ans[i])).length;
    if (right / P.qs.length >= 0.8) setTimeout(confetti, 200);
  }

  /* =================== TRY OUT =================== */
  let TV = 'intro', reviewFilter = 'all', timerT = 0, forceTV = null;
  function buildExam(mode) {
    const m = MODE[mode], qs = [];
    SUBTES.forEach((s) => qs.push(...stratified(s, m.n[s])));
    const now = Date.now();
    S.pending = { mode, qs, ans: Array(qs.length).fill(null), flag: Array(qs.length).fill(false), i: 0, start: now, end: now + m.min * 60000, warn: 0 };
    saveNow(); TV = 'exam'; location.hash = '#tryout'; render();
  }
  async function confirmStart(mode) {
    if (S.pending) { location.hash = '#tryout'; TV = 'exam'; render(); return; }
    const m = MODE[mode];
    const ok = await ask(`Mulai ${m.label.toLowerCase()}?`, `${m.n.TWK + m.n.TIU + m.n.TKP} soal · ${m.min} menit. Timer langsung berjalan dan tetap berjalan meski halaman ditutup. Jawaban tersimpan otomatis.`, 'Mulai sekarang');
    if (ok) buildExam(mode);
  }
  function secOf(i, mode) { const n = MODE[mode].n; return i < n.TWK ? 'TWK' : i < n.TWK + n.TIU ? 'TIU' : 'TKP'; }
  function renderTryout() {
    const v = $('#v-tryout');
    document.body.classList.toggle('exam', !!S.pending && TV === 'exam');
    if (S.pending && TV === 'exam') { v.innerHTML = examHTML(); startTimer(); return; }
    stopTimer();
    if (TV === 'result' && S.last) { v.innerHTML = resultHTML(); return; }
    if (TV === 'review' && S.last) { v.innerHTML = reviewHTML(); return; }
    TV = 'intro';
    v.innerHTML = `<div class="wrap">
      <div class="page-h"><h1>Try out SKD</h1><p class="sub">Rasakan suasana ujian CAT: soal acak, timer berjalan, skor dihitung seperti aturan BKN.</p></div>
      ${S.pending ? `<section class="card" style="border-left:4px solid var(--hl)"><h3>Try out sedang berjalan</h3><p class="muted">Sisa waktu ${mmss(S.pending.end - Date.now())}. ${S.pending.ans.filter((x) => x != null).length} dari ${S.pending.qs.length} soal sudah dijawab.</p><div class="row"><button class="btn" data-act="resume">Lanjutkan</button><button class="btn btn-ghost" data-act="abandon">Batalkan try out</button></div></section>` : ''}
      <div class="modes">${['full', 'mini'].map((k) => { const m = MODE[k]; return `<section class="card mode${k === 'full' ? ' is-main' : ''}"><h3>${m.label}</h3><p class="muted small">${k === 'full' ? 'Format resmi SKD: urutan TWK → TIU → TKP, boleh lompat soal dan menandai ragu-ragu.' : 'Separuh durasi untuk latihan di hari kerja. Ambang batas dihitung proporsional.'}</p>
        <div class="facts"><div><b>${m.n.TWK + m.n.TIU + m.n.TKP}</b>soal</div><div><b>${m.min}</b>menit</div><div><b>${(m.n.TWK + m.n.TIU + m.n.TKP) * 5}</b>skor maks</div></div>
        <button class="btn ${k === 'mini' ? 'btn-ghost' : ''}" data-act="tryout-${k}" ${S.pending ? 'disabled' : ''}>Mulai ${m.label.toLowerCase()}</button></section>`; }).join('')}</div>
      <div class="golden">
        <section class="card rules-card"><h3>Aturan & strategi</h3><ul class="rules">
          <li>TWK dan TIU: benar 5 poin, salah atau kosong 0 — tidak ada pengurangan nilai, jadi <b>jangan biarkan soal kosong</b>.</li>
          <li>TKP: setiap pilihan bernilai 1–5. Pilih sikap yang solutif, taat aturan, dan mengutamakan kepentingan publik.</li>
          <li>Lulus SKD (kebutuhan umum) bila TWK ≥ 65, TIU ≥ 80, dan TKP ≥ 166 — ketiganya, bukan total saja. Setelah itu peserta diperingkat maksimal 3× kebutuhan jabatan.</li>
          <li>Ambang itu setara kira-kira <b>13 dari 30</b> benar di TWK, <b>16 dari 35</b> di TIU, dan rata-rata <b>3,7 poin</b> per soal TKP.</li>
          <li>Soal di CAT tidak harus dikerjakan berurutan. Kerjakan yang cepat dulu, lalu kembali ke soal yang dilewati.</li>
          <li>Kalau skor total seri, BKN membandingkan TKP lebih dulu, lalu TIU, lalu TWK.</li>
          <li>Pintasan papan ketik: A–E memilih jawaban, ← → pindah soal, R tandai ragu-ragu.</li></ul>
          <h3 style="margin-top:var(--sp3)">Anggaran waktu 100 menit</h3>
          <div class="tbudget" role="img" aria-label="Anggaran waktu: TKP 28 menit, TWK 22 menit, TIU 44 menit, tinjau ulang 6 menit">${TBUDGET.map((b) => `<span style="flex:${b.m};--c:${b.c}"><b>${b.s}</b>${b.m} mnt<small>${b.d}</small></span>`).join('')}</div>
          <p class="small muted" style="margin:var(--sp1) 0 0">Urutan ini mendahulukan subtes yang cepat dan menyisakan waktu terbanyak untuk TIU. Rata-rata waktu per soal hanya 54,5 detik. Untuk try out mini, bagi dua semua angkanya.</p>
          <div class="factnote"><b>Kenapa TWK dan TIU perlu porsi latihan terbesar?</b> Di SKD Sekolah Kedinasan 2024, sekitar <b>34%</b> peserta gagal ambang TWK dan <b>34%</b> gagal ambang TIU, sedangkan yang gagal TKP hanya sekitar <b>6%</b> (BKN, LKj PPSS 2024).</div></section>
        <aside class="card"><h3>Riwayat</h3>${S.hist.length ? `<ul class="dates">${S.hist.slice(-5).reverse().map((h) => `<li><b>${h.tot} / ${h.mode === 'full' ? 550 : 275}</b><span>${fTime(h.t)} · ${h.pass ? '✓ lolos ambang' : '✗ belum lolos'}</span></li>`).join('')}</ul><p style="margin:var(--sp1) 0 0"><a href="#statistik">Lihat semua</a>${S.last ? ` · <a href="#tryout" data-act="show-result">Hasil terakhir</a>` : ''}</p>` : '<p class="muted small">Belum ada try out. Mulailah dengan try out penuh untuk mengukur nilai awal.</p>'}</aside>
      </div></div>`;
  }
  function examHTML() {
    const E = S.pending, q = E.qs[E.i], n = MODE[E.mode].n, sec = secOf(E.i, E.mode);
    const answered = E.ans.filter((x) => x != null).length;
    let start = 0;
    const groups = SUBTES.map((s) => {
      const from = start; start += n[s];
      const btns = E.qs.slice(from, start).map((_, k) => { const i = from + k; const c = E.flag[i] ? 'is-ragu' : E.ans[i] != null ? 'is-ans' : ''; return `<button class="${c}${i === E.i ? ' is-cur' : ''}" data-jump="${i}" aria-label="Soal ${i + 1}${E.ans[i] != null ? ', dijawab' : ''}${E.flag[i] ? ', ragu-ragu' : ''}">${i + 1}</button>`; }).join('');
      const got = E.ans.slice(from, start).filter((x) => x != null).length;
      return `<div class="navgrid-h"><span>${s}</span><span>${got}/${n[s]}</span></div><div class="navgrid">${btns}</div>`;
    }).join('');
    return `<div class="wrap">
      <div class="exam-bar"><div class="exam-sec">${MODE[E.mode].label} · ${sec}<small>${answered} dari ${E.qs.length} dijawab</small></div>
        <div class="timer" aria-label="Sisa waktu">${ico('timer')}<span id="timer">${mmss(E.end - Date.now())}</span></div>
        <button class="btn btn-ghost btn-s navtoggle" data-act="toggle-nav" aria-expanded="false">Nomor soal</button>
        <button class="btn btn-danger btn-s" data-act="finish">Selesai</button></div>
      <div class="golden">
        <article class="qcard">${qBody(q, E.i + 1, E.qs.length, E.flag[E.i] ? '<span class="tag" style="background:var(--hl);color:var(--hl-ink)">Ragu-ragu</span>' : '')}${optsHTML(q, E.ans[E.i], 'exam')}
          <div class="exam-foot"><button class="btn btn-ghost" data-act="prev" ${E.i === 0 ? 'disabled' : ''}>‹ <span class="lg">Sebelumnya</span><span class="sm">Kembali</span></button><button class="btn btn-ghost" data-act="ragu" aria-pressed="${E.flag[E.i]}">Ragu-ragu</button><button class="btn" data-act="next">${E.i + 1 < E.qs.length ? '<span class="lg">Simpan &amp; lanjut</span><span class="sm">Lanjut</span> ›' : 'Simpan'}</button></div></article>
        <aside class="card navpanel" id="navpanel" aria-label="Navigasi nomor soal">${groups}
          <div class="legend"><span><i style="background:var(--ok)"></i>Dijawab</span><span><i style="background:var(--hl)"></i>Ragu-ragu</span><span><i style="border:1.5px solid var(--line-2)"></i>Belum</span></div></aside>
      </div></div>`;
  }
  function startTimer() {
    stopTimer();
    const tick = () => {
      const E = S.pending; if (!E) return stopTimer();
      const rem = E.end - Date.now(), el = $('#timer');
      if (el) { el.textContent = mmss(rem); el.parentElement.classList.toggle('warn', rem < 5 * 60000); }
      if (rem <= 10 * 60000 && E.warn < 1) { E.warn = 1; save(); toast('Sisa waktu 10 menit'); }
      if (rem <= 5 * 60000 && E.warn < 2) { E.warn = 2; save(); toast('Sisa waktu 5 menit — pastikan tidak ada soal kosong'); }
    };
    tick(); timerT = setInterval(tick, 500);
  }
  function stopTimer() { clearInterval(timerT); timerT = 0; }
  function examGo(i) { const E = S.pending; if (!E) return; E.i = Math.max(0, Math.min(E.qs.length - 1, i)); save(); renderTryout(); if (window.scrollY > 200) window.scrollTo(0, 0); }
  function examPick(i) { const E = S.pending; if (!E) return; E.ans[E.i] = E.ans[E.i] === i ? null : i; save(); renderTryout(); }
  async function askFinish() {
    const E = S.pending, kosong = E.ans.filter((x) => x == null).length, ragu = E.flag.filter(Boolean).length;
    const ok = await ask('Akhiri try out?', `${kosong ? `<b>${kosong} soal belum dijawab</b> (bernilai 0). ` : 'Semua soal sudah dijawab. '}${ragu ? `${ragu} soal masih ditandai ragu-ragu. ` : ''}Sisa waktu ${mmss(E.end - Date.now())}.`, 'Ya, akhiri', 'Kembali ke soal', true);
    if (ok) finishExam(false);
  }
  function finishExam(auto) {
    const E = S.pending; if (!E) return;
    stopTimer();
    const sc = { TWK: 0, TIU: 0, TKP: 0 };
    E.qs.forEach((q, i) => { sc[q.s] += scoreOf(q, E.ans[i]); track(q, E.ans[i]); });
    const m = MODE[E.mode], pgOf = (s) => (E.mode === 'full' ? PG[s] : Math.ceil((PG[s] * m.n[s]) / MODE.full.n[s]));
    const pass = SUBTES.every((s) => sc[s] >= pgOf(s)), tot = sc.TWK + sc.TIU + sc.TKP;
    const t = Date.now(), dur = Math.min(t, E.end) - E.start;
    S.hist.push({ t, mode: E.mode, sc, tot, pass, dur });
    if (S.hist.length > 100) S.hist.shift();
    S.last = { t, mode: E.mode, qs: E.qs, ans: E.ans, flag: E.flag, sc, tot, pass, dur };
    S.pending = null; saveNow();
    TV = 'result'; forceTV = 'result'; document.body.classList.remove('exam');
    if (location.hash !== '#tryout') location.hash = '#tryout'; else { forceTV = null; render(); }
    if (auto) toast('Waktu habis, jawaban otomatis dikumpulkan');
    if (pass) setTimeout(confetti, 250);
    window.scrollTo(0, 0);
  }
  function delta() {
    const H = S.hist, last = H[H.length - 1], prev = H.slice(0, -1).reverse().find((h) => h.mode === (last && last.mode));
    if (!last || !prev) return '';
    const d = last.tot - prev.tot;
    return d > 0 ? `<span class="delta">Naik ${d} poin dari try out sebelumnya</span>` : d < 0 ? `<span class="status bad">Turun ${-d} poin dari sebelumnya</span>` : '';
  }
  const TBUDGET = [{ s: 'TKP', m: 28, d: '35–40 dtk/soal', c: 'var(--tkp)' }, { s: 'TWK', m: 22, d: '40–45 dtk/soal', c: 'var(--twk)' }, { s: 'TIU', m: 44, d: '70–75 dtk/soal', c: 'var(--tiu)' }, { s: 'Tinjau', m: 6, d: 'soal ragu', c: 'var(--muted)' }];
  // Zona skor (perkiraan, bukan data resmi): jumlah ambang 311; skor tertinggi nasional CPNS 2024 = 509.
  const ZONES = [{ a: 0, b: 311, t: 'Di bawah 311', d: 'Jumlah ketiga ambang belum tercapai', c: 'var(--bad)' }, { a: 311, b: 400, t: 'Aman ambang', d: 'Lolos ambang, tetapi rawan kalah peringkat', c: 'var(--hl-press)' }, { a: 400, b: 480, t: 'Kompetitif', d: 'Bersaing untuk banyak formasi', c: 'var(--ok)' }, { a: 480, b: 550, t: 'Elite', d: 'Setara skor teratas nasional', c: 'var(--purple)' }];
  function zoneHTML(tot, mode) {
    const v = Math.min(550, mode === 'full' ? tot : tot * 2), z = ZONES.find((x) => v >= x.a && v < x.b) || ZONES[3];
    return `<div class="zones"><div class="zones-h"><b>Zona skor: ${z.t}</b><span class="small muted">${mode === 'full' ? '' : `Skor mini ×2 ≈ ${v}. `}${z.d}.</span></div>
      <div class="zbar" role="img" aria-label="Skor ${v} dari 550, zona ${z.t}">${ZONES.map((x) => `<span style="flex:${x.b - x.a};--c:${x.c}"${x === z ? ' class="is-on"' : ''}>${x.t}<small>${x.a}${x.b === 550 ? '+' : `–${x.b - 1}`}</small></span>`).join('')}<i style="left:${(v / 550) * 100}%"></i></div>
      <p class="small muted" style="margin:var(--sp1) 0 0">Zona ini perkiraan untuk memasang target, bukan data resmi BKN. Peserta yang lolos ambang masih diperingkat, dan skor SKD tertinggi nasional CPNS 2024 adalah 509.</p></div>`;
  }
  function resultHTML() {
    const R = S.last, m = MODE[R.mode];
    const rows = {};
    R.qs.forEach((q, i) => { const k = `${q.s}|${q.sub}`; const r = rows[k] || (rows[k] = { s: q.s, sub: q.sub, sc: 0, max: 0, n: 0, ok: 0 }); r.sc += scoreOf(q, R.ans[i]); r.max += 5; r.n++; if (!isWrong(q, R.ans[i])) r.ok++; });
    const list = Object.values(rows).sort((a, b) => a.sc / a.max - b.sc / b.max);
    const fail = SUBTES.filter((s) => R.sc[s] < (R.mode === 'full' ? PG[s] : Math.ceil((PG[s] * m.n[s]) / MODE.full.n[s])));
    return `<div class="wrap">
      <div class="page-h"><h1>${R.pass ? 'Selamat, semua ambang terlampaui!' : `Belum lolos ambang ${andList(fail)}. Ayo kejar!`}</h1><p class="sub">${m.label}, ${fTime(R.t)}, selesai dalam ${Math.round(R.dur / 60000)} menit.</p></div>
      <div class="golden">
        <section class="card">
          <div class="score-hero"><div class="summary-big">${R.tot}<small> / ${(m.n.TWK + m.n.TIU + m.n.TKP) * 5}</small></div><span class="status ${R.pass ? 'ok' : 'bad'}">${R.pass ? 'Memenuhi passing grade' : 'Belum memenuhi passing grade'}</span>${delta()}</div>
          ${pgBars(R.sc, R.mode)}
          ${zoneHTML(R.tot, R.mode)}
          <div class="row" style="margin-top:var(--sp2)"><button class="btn" data-act="review">Lihat pembahasan</button><button class="btn btn-ghost" data-act="to-intro">Try out lagi</button>${S.salah.length ? `<button class="btn btn-gold" data-go='{"t":"salah"}'>Ulangi soal salah</button>` : ''}</div>
        </section>
        <figure class="card hero-fig"><figcaption><b>Peta jawaban</b><span class="small muted">${R.ans.filter((x) => x != null).length} dari ${R.qs.length} dijawab</span></figcaption>${cellsHTML(R)}${cellsLegend(R)}</figure>
      </div>
      <section class="card"><h2>Skor per materi</h2><p class="small muted">Diurutkan dari yang paling lemah. Tekan "Latih" untuk langsung berlatih materi itu.</p>
        <div class="acc two">${list.map((r) => `<div class="acc-row" style="--c:${COLOR[r.s]}"><span><span class="tag tag-${r.s}">${r.s}</span> ${esc(r.sub)}</span><div class="progress"><span style="width:${(r.sc / r.max) * 100}%"></span></div><b>${r.sc}/${r.max}</b><button class="btn btn-ghost btn-s" data-go='${esc(JSON.stringify({ t: 'latihan', s: r.s, sub: r.sub, n: 10 }))}'>Latih</button></div>`).join('')}</div></section>
    </div>`;
  }
  function reviewHTML() {
    const R = S.last;
    const F = { all: 'Semua', wrong: 'Salah / skor rendah', ragu: 'Ragu-ragu', empty: 'Kosong' };
    const keep = (q, i) => reviewFilter === 'all' || (reviewFilter === 'wrong' && isWrong(q, R.ans[i])) || (reviewFilter === 'ragu' && R.flag[i]) || (reviewFilter === 'empty' && R.ans[i] == null);
    const cnt = (f) => R.qs.filter((q, i) => (f === 'all' ? 1 : f === 'wrong' ? isWrong(q, R.ans[i]) : f === 'ragu' ? R.flag[i] : R.ans[i] == null)).length;
    let start = 0;
    const secs = SUBTES.map((s) => {
      const n = MODE[R.mode].n[s], from = start; start += n;
      const items = R.qs.slice(from, start).map((q, k) => (keep(q, from + k) ? revItem(q, R.ans[from + k], from + k + 1, R.flag[from + k]) : '')).join('');
      return items ? `<h2 style="margin:var(--sp2) 0 var(--sp1)"><span class="tag tag-${s}">${s}</span> ${NAMA[s]}</h2><div class="revlist">${items}</div>` : '';
    }).join('');
    return `<div class="wrap"><div class="page-h"><h1>Pembahasan jawaban</h1><p class="sub">Try out ${fTime(R.t)}. Buka soal untuk melihat penjelasannya.</p></div>
      <div class="toolbar"><div class="row">${Object.entries(F).map(([k, l]) => `<button class="chip" data-act="rev-filter" data-v="${k}" aria-pressed="${reviewFilter === k}">${l} <small>${cnt(k)}</small></button>`).join('')}</div><button class="btn btn-ghost btn-s" data-act="show-result">Kembali ke hasil</button></div>
      <div>${secs || '<div class="empty">Tidak ada soal untuk filter ini.</div>'}</div></div>`;
  }
  function updateRunbar() {
    const rb = $('#runbar'), on = S.pending && !(route() === 'tryout' && TV === 'exam');
    rb.hidden = !on;
    if (on) rb.innerHTML = `<div class="wrap"><span>Try out masih berjalan, sisa ${mmss(S.pending.end - Date.now())}</span><a href="#tryout" data-act="resume">Kembali ke soal</a></div>`;
  }

  /* =================== JADWAL =================== */
  let jFilter = 'week';
  function weekRange() {
    let t = todayStr(); if (t < J.start) t = J.start; if (t > J.end) t = J.end;
    const d = parseD(t), mon = new Date(d); mon.setDate(d.getDate() - ((d.getDay() + 6) % 7));
    const sun = new Date(mon); sun.setDate(mon.getDate() + 6);
    const f = (x) => `${x.getFullYear()}-${pad(x.getMonth() + 1)}-${pad(x.getDate())}`;
    return [f(mon), f(sun)];
  }
  function renderJadwal() {
    const t = todayStr(), all = J.days.flatMap((d) => d.tasks), dn = all.filter((x) => S.done[x.id]).length;
    const [w0, w1] = weekRange();
    const show = (d) => jFilter === 'all' || (jFilter === 'week' && d.date >= w0 && d.date <= w1) || (jFilter === 'open' && doneCount(d) < d.tasks.length);
    const late = J.days.filter((d) => d.date < t && doneCount(d) < d.tasks.length).length;
    const phases = J.phases.map((p) => {
      const days = J.days.filter((d) => d.phase === p.n && show(d));
      if (!days.length) return '';
      return `<section class="phase" data-p="${p.n}"><div class="phase-h"><span class="phase-n">Fase ${p.n}</span><h2>${esc(p.name)}</h2><p>${fDate(p.from)} – ${fDate(p.to)} · ${esc(p.goal)}</p></div>
        <div class="phase-days">${days.map((d) => { const c = doneCount(d), full = c === d.tasks.length; const cls = `${d.date === t ? ' is-today' : ''}${d.date < t && !full ? ' is-late' : ''}${full ? ' is-full' : ''}`; const dt = parseD(d.date);
          return `<article class="day${cls}" id="d-${d.date}"><div class="day-date"><span class="day-n">${dt.getDate()}</span><span class="day-m">${BLN[dt.getMonth()]}</span><span class="day-w">${HARI[dt.getDay()]}</span></div>
          <div><div class="day-h">${d.date === t ? '<b>Hari ini</b>' : ''}${d.label ? `<b>${esc(d.label)}</b>` : ''}<span>${c === d.tasks.length ? 'Beres semua' : `${c} dari ${d.tasks.length} selesai`}, sekitar ${d.tasks.reduce((s, x) => s + (x.min || 0), 0)} menit</span></div><ul class="tasks">${d.tasks.map(taskHTML).join('')}</ul></div></article>`; }).join('')}</div></section>`;
    }).join('');
    $('#v-jadwal').innerHTML = `<div class="wrap">
      <div class="golden">
        <div class="page-h"><h1>Jadwal belajar harian</h1><p class="sub">9 minggu, 1 Desember 2026 sampai 1 Februari 2027. Centang yang sudah beres; tombol di tiap tugas langsung membuka latihannya.</p></div>
        <aside class="card sumcard"><div class="kpis"><div class="kpi"><b>${dn}/${all.length}</b><span>tugas selesai</span></div><div class="kpi"><b>${Math.max(0, diffDays(t, J.skd.start))}</b><span>hari menuju SKD</span></div><div class="kpi"><b>${S.hist.length}</b><span>try out dikerjakan</span></div><div class="kpi"><b style="color:${late ? 'var(--bad)' : 'inherit'}">${late}</b><span>hari belum tuntas</span></div></div>
          <div class="progress"><span style="width:${(dn / all.length) * 100}%"></span></div></aside>
      </div>
      <div class="toolbar"><div class="row" role="group" aria-label="Filter jadwal">${[['week', 'Minggu ini'], ['all', 'Semua 63 hari'], ['open', 'Belum tuntas']].map(([k, l]) => `<button class="chip" data-act="jfilter" data-v="${k}" aria-pressed="${jFilter === k}">${l}</button>`).join('')}</div>
        <div class="row"><button class="btn btn-ghost btn-s" data-act="copy-today">${ico('copy')}Salin to-do hari ini</button><button class="btn btn-s" data-act="goto-today">${ico('cal')}Ke hari ini</button></div></div>
      <div>${phases || '<div class="empty">Semua tugas di sini sudah beres. Mantap!</div>'}</div>
      <section class="card after"><h3>2–21 Februari 2027: hari H SKD</h3><p class="muted" style="margin:0">Tanggal dan sesi tiap peserta diumumkan 27 Januari – 1 Februari 2027 di SSCASN. Jika sesimu setelah 2 Februari, ulangi pola Fase 3 (try out selang sehari) sampai H-2, lalu H-1 istirahat. Hasil SKD diumumkan 1–7 Maret 2027.</p></section>
    </div>`;
  }
  function todayText() {
    const pd = planDayForToday(); if (!pd.d) return pd.note;
    return `To-do SKD ${fDate(pd.d.date, true)}${pd.d.label ? ` (${pd.d.label})` : ''}\n` + pd.d.tasks.map((x) => `${S.done[x.id] ? '☑' : '☐'} [${x.tag}] ${x.txt}${x.min ? ` (±${x.min} mnt)` : ''}`).join('\n');
  }

  /* =================== STATISTIK =================== */
  let chartRO = null;
  function renderStatistik() {
    const H = S.hist, full = H.filter((h) => h.mode === 'full');
    const best = H.length ? Math.max(...H.map((h) => (h.mode === 'full' ? h.tot : h.tot * 2))) : null;
    const avg = H.length ? Math.round(H.slice(-5).reduce((s, h) => s + (h.mode === 'full' ? h.tot : h.tot * 2), 0) / Math.min(5, H.length)) : null;
    const practiced = Object.values(S.stat).reduce((s, v) => s + v[2], 0);
    const accRows = SUBTES.flatMap((s) => subsOf(s).map((sub) => { const st = S.stat[`${s}|${sub}`]; return { s, sub, p: st ? st[0] / st[1] : null, n: st ? st[2] : 0 }; }))
      .sort((a, b) => (a.p ?? 2) - (b.p ?? 2));
    $('#v-statistik').innerHTML = `<div class="wrap">
      <div class="page-h"><h1>Perkembanganmu</h1><p class="sub">Skor try out, materi yang masih lemah, dan riwayat belajar. Semua tersimpan di browser ini.</p></div>
      <div class="golden">
        <section class="card"><h2>Perkembangan skor try out</h2><p class="small muted">Skala 550 (try out mini dikali 2). Garis putus-putus = total ambang 311.</p>
          ${H.length ? '<div class="fig" id="chart"></div>' : '<div class="empty">Belum ada try out. Grafik muncul setelah try out pertama.</div>'}</section>
        <aside class="card"><div class="kpis">
          <div class="kpi"><b>${best ?? '—'}</b><span>skor terbaik (skala 550)</span></div>
          <div class="kpi"><b>${avg ?? '—'}</b><span>rata-rata 5 try out terakhir</span></div>
          <div class="kpi"><b>${H.length}</b><span>try out (${full.length} penuh)</span></div>
          <div class="kpi"><b>${practiced}</b><span>soal dikerjakan</span></div></div>
          <p class="small muted" style="margin:var(--sp1) 0 0">Target realistis: total ≥ 400 dengan setiap subtes di atas ambang, karena peringkat menentukan siapa yang lanjut ke SKB.</p></aside>
      </div>
      <section class="card"><h2>Akurasi per materi</h2><p class="small muted">Dari semua latihan dan try out. Materi terlemah di atas.</p>
        <div class="acc two">${accRows.map((r) => `<div class="acc-row" style="--c:${COLOR[r.s]}"><span><span class="tag tag-${r.s}">${r.s}</span> ${esc(r.sub)}</span><div class="progress"><span style="width:${(r.p || 0) * 100}%"></span></div><b>${r.p == null ? '—' : Math.round(r.p * 100) + '%'}</b><button class="btn btn-ghost btn-s" data-go='${esc(JSON.stringify({ t: 'latihan', s: r.s, sub: r.sub, n: 10 }))}'>Latih</button></div>`).join('')}</div></section>
      ${H.length ? `<section class="card"><h2>Riwayat try out</h2><div class="scroll"><table class="stack"><thead><tr><th>Waktu</th><th>Mode</th><th class="num">TWK</th><th class="num">TIU</th><th class="num">TKP</th><th class="num">Total</th><th>Status</th></tr></thead><tbody>
        ${H.slice().reverse().map((h) => `<tr><td data-l="Waktu">${fTime(h.t)}</td><td data-l="Mode">${h.mode === 'full' ? 'Penuh' : 'Mini'}</td><td class="num" data-l="TWK">${h.sc.TWK}</td><td class="num" data-l="TIU">${h.sc.TIU}</td><td class="num" data-l="TKP">${h.sc.TKP}</td><td class="num" data-l="Total"><b>${h.tot}</b></td><td data-l="Status">${h.pass ? '✓ Lolos ambang' : '✗ Belum'}</td></tr>`).join('')}</tbody></table></div></section>` : ''}
      <section class="card"><h2>Data progres</h2><p class="small muted">Progres hanya tersimpan di browser ini. Ekspor untuk cadangan atau untuk dipindahkan ke perangkat lain.</p>
        <div class="row"><button class="btn btn-ghost" data-act="export">Ekspor (.json)</button><label class="btn btn-ghost" style="cursor:pointer">Impor<input type="file" accept="application/json,.json" id="import" hidden></label><button class="btn btn-danger" data-act="reset">Hapus semua data</button></div></section>
    </div>`;
    if (H.length) drawChart();
  }
  function drawChart() {
    const box = $('#chart'); if (!box) return;
    if (chartRO) chartRO.disconnect();
    const pts = S.hist.map((h) => ({ v: h.mode === 'full' ? h.tot : h.tot * 2, mini: h.mode === 'mini', t: h.t }));
    const draw = () => {
      const W = box.clientWidth, H = box.clientHeight, padL = 40, padR = 16, padT = 16, padB = 30;
      const x = (i) => padL + (pts.length === 1 ? (W - padL - padR) / 2 : (i * (W - padL - padR)) / (pts.length - 1));
      const y = (v) => padT + (1 - v / 550) * (H - padT - padB);
      const grid = [0, 110, 220, 330, 440, 550].map((g) => `<line x1="${padL}" x2="${W - padR}" y1="${y(g)}" y2="${y(g)}" stroke="var(--line)"/><text x="${padL - 8}" y="${y(g) + 4}" text-anchor="end" font-size="12" fill="var(--muted)">${g}</text>`).join('');
      const line = pts.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(p.v).toFixed(1)}`).join(' ');
      const dots = pts.map((p, i) => `<circle cx="${x(i)}" cy="${y(p.v)}" r="${i === pts.length - 1 ? 6 : 4}" fill="${p.v >= 311 ? 'var(--ok)' : 'var(--bad)'}" stroke="var(--card)" stroke-width="2"><title>${fTime(p.t)} · ${p.v}${p.mini ? ' (mini ×2)' : ''}</title></circle>`).join('');
      const last = pts[pts.length - 1], lx = x(pts.length - 1);
      const lbl = `<text x="${Math.min(lx, W - padR - 4)}" y="${y(last.v) - 12}" text-anchor="${lx > W - 60 ? 'end' : 'middle'}" font-size="14" font-weight="800" fill="var(--ink)">${last.v}</text>`;
      const step = Math.max(1, Math.ceil(pts.length / Math.max(2, Math.floor((W - padL) / 70))));
      const xl = W < 520 ? '' : pts.map((p, i) => (i % step === 0 || i === pts.length - 1 ? `<text x="${x(i)}" y="${H - 8}" text-anchor="middle" font-size="12" fill="var(--muted)">#${i + 1}</text>` : '')).join('');
      box.innerHTML = `<svg role="img" aria-label="Grafik skor try out, terakhir ${last.v}">${grid}<line x1="${padL}" x2="${W - padR}" y1="${y(311)}" y2="${y(311)}" stroke="var(--red)" stroke-dasharray="6 5" stroke-width="1.5"/><text x="${W - padR}" y="${y(311) - 6}" text-anchor="end" font-size="12" fill="var(--red)">ambang 311</text><path d="${line}" fill="none" stroke="var(--brand)" stroke-width="2.5" stroke-linejoin="round"/>${dots}${lbl}${xl}</svg>`;
    };
    chartRO = new ResizeObserver(draw); chartRO.observe(box);
  }

  /* =================== SUMBER =================== */
  function renderSumber() {
    const SRC = [
      ['SSCASN BKN', 'https://sscasn.bkn.go.id', 'Portal resmi pendaftaran, pengumuman, formasi, dan jadwal seleksi.'],
      ['Badan Kepegawaian Negara', 'https://www.bkn.go.id', 'Siaran pers dan informasi pelaksanaan seleksi CAT.'],
      ['Kementerian PANRB', 'https://menpan.go.id', 'Berita resmi kebijakan pengadaan CPNS.'],
      ['JDIH KemenPANRB', 'https://jdih.menpan.go.id', 'Teks KepmenPANRB No. 674/2026 (mekanisme seleksi & nilai ambang batas).'],
      ['Simulasi CAT BKN', 'https://cat.bkn.go.id/simulasi', 'Simulasi resmi untuk mengenal tampilan ujian CAT.'],
      ['JDIH BPK', 'https://peraturan.bpk.go.id', 'Teks UUD NRI 1945, UU 24/2009, UU 23/2019, UU 20/2023, UU 12/2011.'],
      ['BPIP', 'https://bpip.go.id', 'Materi pembinaan ideologi Pancasila.'],
      ['MPR RI', 'https://www.mpr.go.id', 'Materi sosialisasi empat pilar / konsensus kebangsaan.'],
      ['EYD Edisi V', 'https://ejaan.kemdikbud.go.id', 'Kaidah ejaan resmi untuk soal bahasa Indonesia.'],
      ['KBBI Daring', 'https://kbbi.kemdikbud.go.id', 'Cek kata baku dan makna kata.'],
      ['ACLC KPK', 'https://aclc.kpk.go.id', 'Materi integritas, gratifikasi, dan antikorupsi.'],
      ['BNPT', 'https://www.bnpt.go.id', 'Informasi pencegahan radikalisme dan terorisme.'],
    ];
    const VID = [
      ['Privat Al Faiz', 'Pembahasan TWK, TIU, dan TKP dengan model soal terbaru. Situs bimbel: privatalfaiz.id'],
      ['Fandy AP', 'Kuat untuk TKP: nilai dasar ASN dan kata kunci tiap aspek.'],
      ['Dhedi R Ghazali', 'Pembahasan TWK yang panjang dan mendetail.'],
      ['Viracun', 'Pembahasan TWK, TIU, TKP dengan penyampaian yang tenang.'],
      ['BerASN', 'Materi SKD yang dibahas menyeluruh.'],
      ['Sang Tutor', 'Pembahasan sederhana dan praktis untuk kesulitan yang sering muncul.'],
    ];
    const KISI = [
      ['TWK', 'Nasionalisme, integritas, bela negara, empat konsensus kebangsaan (Pancasila, UUD NRI 1945, NKRI, Bhinneka Tunggal Ika), bahasa Indonesia', 30, 'Benar 5 · salah/kosong 0', '65 (maks 150)'],
      ['TIU', 'Verbal: silogisme, penalaran induktif, analitis · Numerik: berhitung, deret angka, perbandingan kuantitatif, soal cerita · Figural: serial, analogi, penalaran matriks', 35, 'Benar 5 · salah/kosong 0', '80 (maks 175)'],
      ['TKP', 'Pelayanan publik, jejaring kerja, sosial budaya, adaptasi TIK, profesionalisme, antiradikalisme', 45, 'Skor 1–5 · kosong 0', '166 (maks 225)'],
    ];
    $('#v-sumber').innerHTML = `<div class="wrap">
      <div class="page-h"><h1>Kisi-kisi & sumber terpercaya</h1><p class="sub">Rujukan resmi per 30 November 2026, ditambah kanal video untuk belajar.</p></div>
      <div class="golden">
        <section class="card"><h2>Kisi-kisi SKD 2026</h2><p class="small muted">KepmenPANRB No. 674 Tahun 2026 tentang Mekanisme Seleksi Pengadaan PNS dan Nilai Ambang Batas SKD Tahun Anggaran 2026 (ditetapkan 20 November 2026).</p>
          <table class="stack"><thead><tr><th>Subtes</th><th>Materi</th><th class="num">Soal</th><th>Penilaian</th><th>Ambang</th></tr></thead><tbody>
          ${KISI.map((r) => `<tr><td data-l="Subtes"><span class="tag tag-${r[0]}">${r[0]}</span></td><td data-l="Materi">${esc(r[1])}</td><td class="num" data-l="Soal">${r[2]}</td><td data-l="Penilaian">${esc(r[3])}</td><td data-l="Ambang">${esc(r[4])}</td></tr>`).join('')}</tbody></table>
          <p class="small muted" style="margin:var(--sp1) 0 0">Total 110 soal dalam 100 menit (130 menit bagi penyandang disabilitas sensorik netra pada kebutuhan khusus). Ambang di atas untuk kebutuhan umum; lulusan cum laude & diaspora: total ≥ 311 dan TIU ≥ 85; penyandang disabilitas & putra/putri Papua: total ≥ 286 dan TIU ≥ 60.</p>
          <p class="small muted" style="margin:var(--sp1) 0 0"><b>Komposisi try out di situs ini.</b> Jumlah soal per sub-materi tidak pernah diumumkan resmi, jadi try out memakai estimasi. TWK: empat konsensus 9, bela negara dan nasionalisme 10, integritas 5, bahasa Indonesia 6. TIU: verbal 10, numerik 15, figural 10. TKP: 7–8 soal per aspek. Tipe baru 2026 (penalaran induktif, penalaran matriks, perbandingan kuantitatif tiga data) belum punya contoh soal resmi, sehingga bentuknya di sini adalah prediksi.</p></section>
        <aside class="card"><h3>Jadwal resmi seleksi</h3><ul class="dates">${DATES.map(([d, l]) => `<li><b>${d}</b><span>${esc(l)}</span></li>`).join('')}</ul><p class="small muted" style="margin:var(--sp0) 0 0">Surat Kepala BKN No. 7758/B-KS.04.01/SD/K/2026 (24 November 2026). Jadwal dapat berubah—pantau SSCASN.</p></aside>
      </div>
      <section><h2 style="margin-bottom:var(--sp1)">Sumber resmi untuk belajar</h2><div class="src">${SRC.map(([n, u, d]) => `<a href="${u}" target="_blank" rel="noopener"><b>${esc(n)} ↗</b><span>${esc(d)}</span><em>${u.replace('https://', '')}</em></a>`).join('')}</div></section>
      <section><h2 style="margin-bottom:var(--sp0)">Belajar dari video</h2><p class="small muted" style="max-width:46em">Kanal YouTube pihak ketiga yang sering direkomendasikan media untuk persiapan SKD. Bukan sumber resmi: video lama bisa membahas format soal tahun sebelumnya (misalnya analogi verbal, yang tidak lagi tercantum di kisi-kisi 2026), jadi cocokkan selalu dengan kisi-kisi di atas.</p>
        <div class="src vid">${VID.map(([n, d]) => `<a href="https://www.youtube.com/results?search_query=${encodeURIComponent(n + ' SKD CPNS')}" target="_blank" rel="noopener"><b>${esc(n)} ↗</b><span>${esc(d)}</span><em>Cari di YouTube</em></a>`).join('')}</div></section>
      <section class="note"><h3 style="margin-bottom:var(--sp0)">Tentang soal di situs ini</h3><p>Semua soal ditulis orisinal mengikuti kisi-kisi resmi, bukan salinan soal BKN. Bank soal CAT BKN bersifat rahasia, jadi waspadai pihak yang menjual "bocoran soal" atau "jaminan lulus".</p><p>Pembahasan TWK merujuk teks UUD NRI 1945 dan undang-undang terkait. Skor TKP adalah penilaian pembuat soal berdasarkan prinsip umum TKP; kunci resmi BKN tidak dipublikasikan.</p></section>
    </div>`;
  }

  /* =================== ROUTER & EVENTS =================== */
  const ROUTES = ['beranda', 'latihan', 'arena', 'tryout', 'jadwal', 'statistik', 'sumber', 'masuk', 'akun', 'peringkat', 'admin'];
  const ON = (name) => () => (window.ONLINE ? window.ONLINE.render(name, $(`#v-${name}`)) : null);
  const route = () => { const h = (location.hash || '').slice(1); return ROUTES.includes(h) ? h : 'beranda'; };
  const RENDER = { beranda: renderBeranda, latihan: renderLatihan, arena: () => (window.ARENA ? window.ARENA.render($('#v-arena')) : null), tryout: renderTryout, jadwal: renderJadwal, statistik: renderStatistik, sumber: renderSumber, masuk: ON('masuk'), akun: ON('akun'), peringkat: ON('peringkat'), admin: ON('admin') };
  let lastRoute = '';
  function render() {
    const r = route();
    if (r === 'tryout' && lastRoute !== 'tryout') { TV = S.pending ? 'exam' : forceTV || 'intro'; forceTV = null; }
    if (r !== 'tryout') { document.body.classList.remove('exam'); stopTimer(); }
    if (r !== 'arena' && window.ARENA) window.ARENA.leave();
    ROUTES.forEach((k) => ($(`#v-${k}`).hidden = k !== r));
    document.body.dataset.route = r;
    $$('.nav a').forEach((a) => (a.dataset.r === r ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
    RENDER[r]();
    if (r !== lastRoute) window.scrollTo(0, 0);
    lastRoute = r;
    updateRunbar(); updateStreak();
    document.title = { beranda: 'Latihan SKD CPNS 2026', latihan: 'Latihan · SKD CPNS 2026', arena: 'Arena · SKD CPNS 2026', tryout: 'Try Out · SKD CPNS 2026', jadwal: 'Jadwal · SKD CPNS 2026', statistik: 'Statistik · SKD CPNS 2026', sumber: 'Sumber · SKD CPNS 2026', masuk: 'Masuk · SKD CPNS 2026', akun: 'Akun · SKD CPNS 2026', peringkat: 'Peringkat · SKD CPNS 2026', admin: 'Admin · SKD CPNS 2026' }[r];
    HOOKS.render.forEach((f) => { try { f(r); } catch (e) { /* abaikan */ } });
  }
  // satu detak global: perbarui bilah "try out berjalan" dan kumpulkan otomatis saat waktu habis
  setInterval(() => { if (!S.pending) return; if (S.pending.end <= Date.now()) { finishExam(true); return; } updateRunbar(); }, 1000);
  window.addEventListener('hashchange', render);
  // Dipakai arena.js
  window.APP = {
    get S() { return S; }, save, saveNow, esc, md, shuffle, ico, toast, confetti, ask, markActive, updateStreak, todayStr,
    prep, draw, stratified, scoreOf, isWrong, bestIdx, track, figHTML, optsHTML, feedbackHTML, qBody, subsOf, L, COLOR, SOFT, NAMA,
    J, blank, render, withBuiltin, setCustom, KEY0,
    get KEY() { return KEY; },
    streakN: () => streak().n,
    // Ganti penyimpanan aktif (akun lain / tamu). data = isi progres dari awan, atau null untuk memuat dari perangkat.
    setStore(key, data) {
      clearTimeout(saveT); saveNow(); KEY = key;
      if (data) S = Object.assign(blank(), data);
      else { try { const r = localStorage.getItem(KEY); S = r ? Object.assign(blank(), JSON.parse(r)) : blank(); } catch (e) { S = blank(); } }
      P = null; TV = 'intro';
      try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* abaikan */ }
      render();
    },
    peek(key) { try { const r = localStorage.getItem(key); return r ? JSON.parse(r) : null; } catch (e) { return null; } },
  };

  function runGo(go) {
    if (go.t === 'latihan') startPractice(go.s, go.sub || '', go.n || 10);
    else if (go.t === 'tryout') confirmStart(go.m || 'full');
    else if (go.t === 'salah') startSalah();
    else if (go.t === 'stat') location.hash = '#statistik';
  }

  document.addEventListener('click', async (e) => {
    const navT = e.target.closest('.nav a[data-r=tryout]');
    if (navT && route() === 'tryout' && !S.pending && TV !== 'intro') { e.preventDefault(); TV = 'intro'; render(); window.scrollTo(0, 0); return; }
    const navL = e.target.closest('.nav a[data-r=latihan]');
    if (navL && route() === 'latihan' && P && P.i >= P.qs.length) { e.preventDefault(); P = null; render(); return; }
    const go = e.target.closest('[data-go]');
    if (go) { e.preventDefault(); try { runGo(JSON.parse(go.dataset.go)); } catch (err) { /* abaikan */ } return; }
    const opt = e.target.closest('[data-opt]');
    if (opt && !opt.disabled) {
      const i = +opt.dataset.opt;
      if (route() === 'tryout' && S.pending && TV === 'exam') examPick(i); else if (route() === 'latihan' && P) pickPractice(i);
      return;
    }
    const jump = e.target.closest('[data-jump]');
    if (jump) { examGo(+jump.dataset.jump); return; }
    const el = e.target.closest('[data-act]'); if (!el) return;
    const act = el.dataset.act, v = el.dataset.v;
    switch (act) {
      case 'anim': { const q = AQ.get(el.dataset.aq), box = el.nextElementSibling; if (q && box && window.ANIM) { box.hidden = false; el.hidden = true; window.ANIM.mount(box, q); } break; }
      case 'tryout-full': confirmStart('full'); break;
      case 'tryout-mini': confirmStart('mini'); break;
      case 'resume': e.preventDefault(); TV = 'exam'; if (location.hash !== '#tryout') location.hash = '#tryout'; else render(); break;
      case 'abandon': if (await ask('Batalkan try out?', 'Jawaban try out ini akan dihapus dan tidak dihitung.', 'Ya, batalkan', 'Kembali', true)) { S.pending = null; saveNow(); TV = 'intro'; render(); } break;
      case 'prev': examGo(S.pending.i - 1); break;
      case 'next': if (S.pending.i + 1 < S.pending.qs.length) examGo(S.pending.i + 1); else askFinish(); break;
      case 'ragu': S.pending.flag[S.pending.i] = !S.pending.flag[S.pending.i]; save(); renderTryout(); break;
      case 'finish': askFinish(); break;
      case 'toggle-nav': { const np = $('#navpanel'); const open = np.classList.toggle('open'); el.setAttribute('aria-expanded', open); if (open) np.scrollIntoView({ behavior: 'smooth', block: 'start' }); break; }
      case 'review': TV = 'review'; reviewFilter = 'all'; render(); window.scrollTo(0, 0); break;
      case 'rev-filter': reviewFilter = v; render(); break;
      case 'show-result': e.preventDefault(); TV = 'result'; forceTV = 'result'; if (location.hash !== '#tryout') location.hash = '#tryout'; else { forceTV = null; render(); } window.scrollTo(0, 0); break;
      case 'to-intro': TV = 'intro'; render(); break;
      case 'set-s': setup.s = v; setup.sub = ''; renderLatihan(); break;
      case 'set-sub': setup.sub = v; renderLatihan(); break;
      case 'set-n': setup.n = +v; renderLatihan(); break;
      case 'start-practice': startPractice(setup.s, setup.sub, setup.n); break;
      case 'next-practice': P.i++; P.picked = false; renderLatihan(); window.scrollTo(0, 0); celebratePractice(); break;
      case 'again-practice': { const c = P.cfg; if (c) startPractice(c.s, c.sub, c.n); else startSalah(); break; }
      case 'quit-practice': P = null; renderLatihan(); break;
      case 'jfilter': jFilter = v; renderJadwal(); break;
      case 'goto-today': { if (jFilter === 'open') { jFilter = 'week'; renderJadwal(); } const d = $(`#d-${todayStr()}`) || $(`#d-${J.start}`); if (d) d.scrollIntoView({ behavior: 'smooth', block: 'start' }); break; }
      case 'copy-today': copyText(todayText()); break;
      case 'export': {
        const blob = new Blob([JSON.stringify({ app: 'latihan-skd-cpns-2026', v: 1, data: S }, null, 1)], { type: 'application/json' });
        const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `progres-skd-${todayStr()}.json`; document.body.appendChild(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(a.href), 2000); break;
      }
      case 'reset': if (await ask('Hapus semua data?', 'Centang jadwal, riwayat try out, statistik, dan daftar soal salah akan dihapus dari browser ini.', 'Hapus', 'Batal', true)) { S = blank(); P = null; TV = 'intro'; saveNow(); render(); toast('Data dihapus'); } break;
    }
  });
  document.addEventListener('change', async (e) => {
    const t = e.target;
    if (t.matches('[data-task]')) {
      if (t.checked) { S.done[t.dataset.task] = 1; markActive(); } else delete S.done[t.dataset.task];
      save(); updateStreak();
      const td = dayOf(todayStr());
      if (t.checked && td && td.tasks.some((x) => x.id === t.dataset.task) && doneCount(td) === td.tasks.length) { confetti(); toast('To-do hari ini beres semua. Hebat!'); } t.closest('.task').classList.toggle('is-done', t.checked);
      const r = route(); if (r === 'beranda') renderBeranda(); else if (r === 'jadwal') { const y = window.scrollY; renderJadwal(); window.scrollTo(0, y); }
      const f = document.querySelector(`[data-task="${CSS.escape(t.dataset.task)}"]`); if (f) f.focus({ preventScroll: true });
    }
    if (t.id === 'import' && t.files[0]) {
      try {
        const o = JSON.parse(await t.files[0].text()), d = o.data || o;
        if (!d || typeof d !== 'object' || !('done' in d) || !('hist' in d)) throw new Error('format');
        if (await ask('Impor data?', 'Data di browser ini akan diganti dengan isi file.', 'Ganti data')) { S = Object.assign(blank(), d); saveNow(); render(); toast('Data berhasil diimpor'); }
      } catch (err) { toast('File tidak dikenali sebagai data progres.'); }
      t.value = '';
    }
  });
  document.addEventListener('keydown', (e) => {
    if ($('#dlg').open || e.ctrlKey || e.metaKey || e.altKey || /input|textarea|select/i.test(e.target.tagName)) return;
    const k = e.key.toLowerCase(), idx = 'abcde'.indexOf(k) >= 0 ? 'abcde'.indexOf(k) : '12345'.indexOf(k);
    const r = route();
    if (r === 'tryout' && S.pending && TV === 'exam') {
      const q = S.pending.qs[S.pending.i];
      if (idx >= 0 && idx < q.o.length) { e.preventDefault(); examPick(idx); }
      else if (k === 'arrowright') { e.preventDefault(); examGo(S.pending.i + 1); }
      else if (k === 'arrowleft') { e.preventDefault(); examGo(S.pending.i - 1); }
      else if (k === 'r') { e.preventDefault(); S.pending.flag[S.pending.i] = !S.pending.flag[S.pending.i]; save(); renderTryout(); }
    } else if (r === 'latihan' && P && P.i < P.qs.length) {
      if (!P.picked && idx >= 0 && idx < P.qs[P.i].o.length) { e.preventDefault(); pickPractice(idx); }
      else if (P.picked && (k === 'enter' || k === 'arrowright') && e.target.tagName !== 'BUTTON') { e.preventDefault(); P.i++; P.picked = false; renderLatihan(); window.scrollTo(0, 0); celebratePractice(); }
    }
  });
  // sinkron antar-tab
  window.addEventListener('storage', (e) => { if (e.key === KEY && e.newValue) { try { S = Object.assign(blank(), JSON.parse(e.newValue)); render(); } catch (err) { /* abaikan */ } } });

  // try out yang waktunya habis saat halaman tertutup
  if (S.pending && S.pending.end <= Date.now()) { const p = S.pending; setTimeout(() => { if (S.pending === p) { finishExam(true); } }, 0); }
  render();
})();
