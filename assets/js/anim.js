/* =====================================================================
   Animasi pembahasan: ilustrasi bergerak langkah demi langkah.
   Dipakai di pembahasan Latihan, ringkasan latihan, ulasan try out
   yang sudah selesai, dan Arena. Tidak pernah tampil saat try out berjalan.
   Setiap scene = { html, steps: [{ cap, run(root, instant), ms }] }.
   ===================================================================== */
(function () {
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const cap1 = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  const $ = (r, s) => r.querySelector(s), $$ = (r, s) => [...r.querySelectorAll(s)];
  const RM = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const later = (root, ms, fn) => setTimeout(() => { if (root.isConnected) fn(); }, RM() ? 0 : ms);

  /* ------------------------------ pemutar ------------------------------ */
  function player(box, scene) {
    box.innerHTML = `<div class="anim" role="region" aria-label="Animasi pembahasan">
      <div class="anim-stage">${scene.html}</div>
      <p class="anim-cap" aria-live="polite"></p>
      <div class="anim-ctl">
        <button type="button" class="anim-b" data-a="prev" aria-label="Langkah sebelumnya">‹</button>
        <button type="button" class="anim-b anim-play" data-a="play">Jeda</button>
        <button type="button" class="anim-b" data-a="next" aria-label="Langkah berikutnya">›</button>
        <button type="button" class="anim-b" data-a="replay">Ulangi</button>
        <span class="anim-pos"></span>
      </div></div>`;
    const stage = $(box, '.anim-stage'), capEl = $(box, '.anim-cap'), pos = $(box, '.anim-pos'), playB = $(box, '.anim-play');
    const N = scene.steps.length;
    let i = -1, timer = 0, playing = !RM();
    const dots = () => `<span class="anim-dots">${scene.steps.map((_, k) => `<i class="${k <= i ? 'on' : ''}"></i>`).join('')}</span>`;
    function show(n) {
      clearTimeout(timer);
      if (n <= i) { // mundur/ulang: bangun ulang lalu jalankan langkah sebelumnya seketika
        stage.innerHTML = scene.html; stage.classList.add('no-tr');
        for (let k = 0; k < n; k++) scene.steps[k].run(stage, true);
        void stage.offsetWidth; stage.classList.remove('no-tr');
      }
      i = n; scene.steps[n].run(stage, false);
      capEl.innerHTML = scene.steps[n].cap;
      pos.innerHTML = `${dots()}<span>${n + 1}/${N}</span>`;
      if (playing && n + 1 < N) timer = setTimeout(() => { if (box.isConnected && playing) show(n + 1); }, scene.steps[n].ms || 2600);
      if (n + 1 >= N) { playing = false; playB.textContent = 'Putar'; }
    }
    box.addEventListener('click', (e) => {
      const b = e.target.closest('[data-a]'); if (!b) return;
      const a = b.dataset.a;
      if (a === 'prev' && i > 0) { playing = false; playB.textContent = 'Putar'; show(i - 1); }
      if (a === 'next' && i + 1 < N) { playing = false; playB.textContent = 'Putar'; show(i + 1); }
      if (a === 'replay') { playing = true; playB.textContent = 'Jeda'; show(0); }
      if (a === 'play') {
        if (playing) { playing = false; clearTimeout(timer); playB.textContent = 'Putar'; }
        else { playing = true; playB.textContent = 'Jeda'; show(i + 1 < N ? i + 1 : 0); }
      }
    });
    if (!playing) playB.textContent = 'Putar';
    show(0);
  }

  /* ------------------------------ TKP: tangga skor ------------------------------ */
  const TANGGA = {
    5: 'Skor 5: menyelesaikan masalah sendiri, segera, tuntas, dan tetap sesuai aturan serta wewenang.',
    4: 'Skor 4: sudah benar, tetapi kurang tuntas atau kurang inisiatif dibanding skor 5.',
    3: 'Skor 3: netral atau sekadar prosedural; masalahnya belum benar-benar selesai.',
    2: 'Skor 2: pasif, menghindar, atau melempar tanggung jawab ke orang lain.',
    1: 'Skor 1: merugikan orang lain, melanggar aturan, atau dikuasai emosi.',
  };
  function sceneTKP(q) {
    const o = q.o.slice().sort((a, b) => b.sc - a.sc);
    const html = `<ol class="an-tangga">${o.map((x) => `<li data-sc="${x.sc}"><b>${x.sc}</b><span>${esc(x.t)}</span></li>`).join('')}</ol>`;
    const steps = [{ cap: 'Bayangkan tangga: jawaban terbaik di puncak (skor 5), yang terburuk di bawah (skor 1).', run: () => {}, ms: 2200 }];
    o.forEach((x, k) => steps.push({ cap: TANGGA[x.sc], ms: 3400, run: (r) => { const li = $$(r, 'li')[k]; li.classList.add('on'); } }));
    steps.push({ cap: 'Bandingkan skor 5 dan 4: biasanya bedanya hanya pada satu hal, misalnya tuntas atau tidak, segera atau menunda.', ms: 3000, run: (r) => { $$(r, 'li').slice(0, 2).forEach((li) => li.classList.add('hi')); } });
    return { html, steps };
  }

  /* ------------------------------ Deret ------------------------------ */
  const isPrime = (n) => { if (n < 2) return false; for (let i = 2; i * i <= n; i++) if (n % i === 0) return false; return true; };
  const sgn = (d) => (d >= 0 ? `+${d}` : `−${-d}`);
  const arith = (a) => a.length < 2 || a.every((x, i) => i === 0 || x - a[i - 1] === a[1] - a[0]);
  function detect(t, hint = '') {
    const d = t.slice(1).map((x, i) => x - t[i]);
    // ikuti pola yang disebut pembahasan bila ada beberapa cara membaca deret yang sama
    if (/berselang-seling/.test(hint)) { const ev = t.filter((_, i) => i % 2 === 0), od = t.filter((_, i) => i % 2 === 1); if (arith(ev) && arith(od)) return { name: 'Dua deret berselang-seling', split: true, ev, od }; }
    if (/prima/.test(hint)) for (let c = 0; c <= 3; c++) if (t.every((x) => isPrime(x - c))) return { name: c ? `Bilangan prima berurutan, masing-masing +${c}` : 'Bilangan prima berurutan', ops: d.map(sgn), labels: t.map((x) => (c ? `${x - c}+${c}` : 'prima')) };
    if (d.every((x) => x === d[0])) return { name: 'Selisihnya tetap', ops: d.map(sgn) };
    if (t.every((x) => x !== 0)) { const r = t[1] / t[0]; if (Number.isInteger(r) && r > 1 && t.every((x, i) => i === 0 || x === t[i - 1] * r)) return { name: `Setiap suku dikali ${r}`, ops: d.map(() => `×${r}`) }; }
    const ev = t.filter((_, i) => i % 2 === 0), od = t.filter((_, i) => i % 2 === 1);
    if (t.length >= 6 && arith(ev) && arith(od) && ev[1] - ev[0] !== od[1] - od[0] && !d.every((x, i) => i < 2 || x === d[i % 2])) return { name: 'Dua deret berselang-seling', split: true, ev, od };
    if (d.length >= 4 && d[0] !== d[1] && d.every((x, i) => x === d[i % 2])) return { name: `Operasinya bergantian ${sgn(d[0])} dan ${sgn(d[1])}`, ops: d.map(sgn) };
    for (const start of [0, 1]) { // ×k lalu +m bergantian
      let k = null, m = null, ok = true;
      for (let i = 0; i + 1 < t.length && ok; i++) {
        if ((i + start) % 2 === 0) { if (t[i] === 0 || t[i + 1] % t[i]) ok = false; else { const kk = t[i + 1] / t[i]; if (k === null) k = kk; else if (kk !== k) ok = false; } }
        else { const mm = t[i + 1] - t[i]; if (m === null) m = mm; else if (mm !== m) ok = false; }
      }
      if (ok && k > 1 && m) return { name: `Operasinya bergantian ×${k} dan ${sgn(m)}`, ops: d.map((x, i) => ((i + start) % 2 === 0 ? `×${k}` : sgn(m))) };
    }
    if (t.length >= 4 && t.every((x, i) => i < 2 || x === t[i - 1] + t[i - 2])) return { name: 'Setiap suku = jumlah dua suku sebelumnya', ops: d.map((_, i) => (i === 0 ? '' : `${t[i - 1]}+${t[i]}`)), fibo: true };
    const d2 = d.slice(1).map((x, i) => x - d[i]);
    if (d2.length >= 2 && d2.every((x) => x === d2[0])) {
      let labels = null;
      for (let c = -3; c <= 3 && !labels; c++) { const r0 = Math.sqrt(t[0] - c); if (Number.isInteger(r0) && t.every((x, i) => x - c === (r0 + i) ** 2)) labels = t.map((_, i) => `${r0 + i}²${c ? (c > 0 ? `+${c}` : `−${-c}`) : ''}`); }
      return { name: 'Selisihnya bertambah teratur (deret bertingkat)', ops: d.map(sgn), l2: d2.map(sgn), labels };
    }
    for (let c = 0; c <= 3; c++) if (t.every((x) => isPrime(x - c))) { let consec = true; for (let i = 1; i < t.length; i++) for (let y = t[i - 1] - c + 1; y < t[i] - c; y++) if (isPrime(y)) consec = false; if (consec) return { name: c ? `Bilangan prima berurutan, masing-masing +${c}` : 'Bilangan prima berurutan', ops: d.map(sgn), labels: t.map((x) => (c ? `${x - c}+${c}` : 'prima')) }; }
    return { name: 'Perhatikan selisih antarsuku', ops: d.map(sgn) };
  }
  function sceneDeret(q) {
    const m = q.q.match(/\*\*(.+?)\*\*/); if (!m) return null;
    const raw = m[1].split(',').map((x) => x.trim()).filter(Boolean);
    const ok = q.o.find((o) => o.ok); if (!ok) return null;
    const letters = /^[A-Z]$/.test(raw[0]);
    let shown = raw.filter((x) => x !== '…'), holes = raw.map((x, i) => (x === '…' ? i : -1)).filter((i) => i >= 0);
    let full;
    if (raw[raw.length - 1] === '…' && holes.length === 1) full = shown.concat([ok.t]);
    else { const fill = ok.t.split(' dan '); full = raw.slice(); holes.forEach((h, k) => (full[h] = fill[k])); }
    const qIdx = raw[raw.length - 1] === '…' && holes.length === 1 ? [full.length - 1] : holes;
    const nums = full.map((x) => (letters ? 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.indexOf(x) + 1 : Number(String(x).replace(/\./g, '').replace(',', '.'))));
    if (nums.some((x) => !Number.isFinite(x))) return null;
    const P = detect(nums, q.p || '');
    const chip = (x, i) => `<span class="an-chip${qIdx.includes(i) ? ' is-q' : ''}${P.split ? (i % 2 ? ' s-b' : ' s-a') : ''}" data-i="${i}"><b>${qIdx.includes(i) ? '?' : esc(x)}</b>${letters ? `<small class="an-sub">${nums[i]}</small>` : ''}${P.labels ? `<small class="an-sub">${esc(P.labels[i])}</small>` : ''}</span>`;
    const opsRow = (ops, cls) => `<div class="an-ops ${cls}">${ops.map((o, i) => `<span data-i="${i}">${esc(o)}</span>`).join('')}</div>`;
    let body = `<div class="an-deret" style="--n:${full.length}"><div class="an-row">${full.map(chip).join('')}</div>`;
    if (P.ops) body += opsRow(P.ops, 'l1');
    if (P.l2) body += opsRow(P.l2, 'l2');
    if (P.split) {
      const sub = (arr, off, cls, name) => `<div class="an-split ${cls}"><em>${name}</em>${arr.map((x, j) => `<span class="an-chip sm${qIdx.includes(off + 2 * j) ? ' is-q' : ''}" data-i="${off + 2 * j}"><b>${qIdx.includes(off + 2 * j) ? '?' : letters ? 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[x - 1] : x}</b></span>${j + 1 < arr.length ? `<i>${sgn(arr[1] - arr[0])}</i>` : ''}`).join('')}</div>`;
      body += sub(P.ev, 0, 's-a', 'Urutan ganjil') + sub(P.od, 1, 's-b', 'Urutan genap');
    }
    body += '</div>';
    const steps = [{ cap: letters ? 'Tuliskan deretnya. Untuk huruf, ubah dulu menjadi nomor urut (A = 1, B = 2, …).' : 'Tuliskan deretnya, lalu cari hubungan antara suku yang berdekatan.', ms: 2400, run: (r) => { if (letters) $$(r, '.an-row .an-sub').forEach((e) => e.classList.add('on')); } }];
    if (P.labels && !letters) steps.push({ cap: P.name + '.', ms: 2800, run: (r) => $$(r, '.an-row .an-sub').forEach((e) => e.classList.add('on')) });
    if (P.ops) {
      const last = qIdx.includes(full.length - 1) ? P.ops.length - 1 : P.ops.length;
      steps.push({ cap: P.fibo ? 'Jumlahkan dua suku sebelumnya untuk mendapat suku berikutnya.' : `Hitung perubahan dari satu suku ke suku berikutnya: ${P.name.toLowerCase()}.`, ms: 3200, run: (r, inst) => $$(r, '.an-ops.l1 span').forEach((e, i) => { if (i < last) { e.style.transitionDelay = inst ? '0s' : `${i * 0.18}s`; e.classList.add('on'); } }) });
      if (P.l2) steps.push({ cap: `Selisihnya pun berpola (${P.l2[0]} terus). Jadi selisih berikutnya bisa ditebak.`, ms: 3000, run: (r, inst) => $$(r, '.an-ops.l2 span').forEach((e, i) => { e.style.transitionDelay = inst ? '0s' : `${i * 0.18}s`; e.classList.add('on'); }) });
    }
    if (P.split) steps.push({ cap: 'Pisahkan suku urutan ganjil dan genap: masing-masing punya pola sendiri.', ms: 3400, run: (r) => $$(r, '.an-split').forEach((e) => e.classList.add('on')) });
    steps.push({ cap: `Terapkan pola yang sama. Jawabannya: <b>${esc(ok.t)}</b>.`, ms: 3000, run: (r) => {
      $$(r, '.an-ops span').forEach((e) => e.classList.add('on'));
      $$(r, '.an-chip.is-q').forEach((e) => { const i = +e.dataset.i; e.querySelector('b').textContent = full[i]; e.classList.add('ans'); });
    } });
    return { html: body, steps };
  }

  /* ------------------------------ Figural ------------------------------ */
  const GEN = () => window.GEN;
  const tile = (sp, cls = '') => `<div class="an-tile ${cls}">${GEN().svg(sp)}</div>`;
  const eqGeo = (X, Y) => GEN().key({ ...X, f: 0, n: 1 }) === GEN().key({ ...Y, f: 0, n: 1 });
  const POSN = ['pojok kiri atas', 'tengah atas', 'pojok kanan atas', 'tengah kanan', 'pojok kanan bawah', 'tengah bawah', 'pojok kiri bawah', 'tengah kiri'];
  const FILLN = ['kosong', 'arsir', 'hitam'];
  const SHN = { arrow: 'panah', tri: 'segitiga', flag: 'bentuk L', pennant: 'bendera', sqh: 'persegi setengah hitam', cirh: 'lingkaran setengah hitam', circle: 'lingkaran', square: 'persegi', diamond: 'belah ketupat', star: 'bintang', hex: 'segi enam' };
  function derive(A, B) {
    if (A.sh === 'dotsq') return [{ t: 'dots' }];
    if (A.sh !== B.sh) return [{ t: 'fade', why: `bentuknya berganti dari ${SHN[A.sh] || A.sh} menjadi ${SHN[B.sh] || B.sh}${A.f !== B.f ? `, isinya dari ${FILLN[A.f]} menjadi ${FILLN[B.f]}` : ''}${(A.n || 1) !== (B.n || 1) ? `, jumlahnya dari ${A.n || 1} menjadi ${B.n || 1}` : ''}` }];
    const ops = [], mA = A.m || 0, mB = B.m || 0;
    if (mA !== mB) {
      if (eqGeo(B, { ...A, rot: -(A.rot || 0), m: mB })) ops.push({ t: 'flipX' });
      else if (eqGeo(B, { ...A, rot: 180 - (A.rot || 0), m: mB })) ops.push({ t: 'flipY' });
      else return [{ t: 'fade', why: 'bentuknya dicerminkan dan diputar' }];
    } else if ((A.rot || 0) !== (B.rot || 0) && !eqGeo(A, B)) ops.push({ t: 'rot', d: (B.rot || 0) - (A.rot || 0) });
    if (A.f !== B.f) ops.push({ t: 'fill' });
    if ((A.n || 1) !== (B.n || 1)) ops.push({ t: 'count', d: (B.n || 1) - (A.n || 1) });
    return ops.length ? ops : [{ t: 'same' }];
  }
  function describe(A, B, ops) {
    return ops.map((o) => {
      if (o.t === 'rot') return o.d > 0 ? `diputar ${o.d}° searah jarum jam` : `diputar ${-o.d}° berlawanan arah jarum jam`;
      if (o.t === 'flipX') return 'dicerminkan kiri–kanan (seperti di depan cermin)';
      if (o.t === 'flipY') return 'dicerminkan atas–bawah';
      if (o.t === 'fill') return `isinya berubah dari ${FILLN[A.f]} menjadi ${FILLN[B.f]}`;
      if (o.t === 'count') return o.d > 0 ? `jumlahnya bertambah ${o.d}` : `jumlahnya berkurang ${-o.d}`;
      if (o.t === 'dots') {
        const mv = (a, b) => { const k = (((b - a) % 8) + 8) % 8; return k === 0 ? 'diam' : k <= 4 ? `maju ${k} langkah searah jarum jam` : `maju ${8 - k} langkah berlawanan arah jarum jam`; };
        return `titik hitam ${mv(A.p[0], B.p[0])}` + (A.p.length > 1 ? `, titik putih ${mv(A.p[1], B.p[1])}` : '');
      }
      if (o.t === 'fade') return o.why;
      return 'tidak berubah';
    }).join(', lalu ');
  }
  const DPOS = [[20, 20], [50, 20], [80, 20], [80, 50], [80, 80], [50, 80], [20, 80], [20, 50]];
  const dotsSVG = (sp) => `<svg class="fig-svg" viewBox="0 0 100 100" aria-hidden="true"><rect x="20" y="20" width="60" height="60" fill="none" stroke="currentColor" stroke-width="2.4" vector-effect="non-scaling-stroke"/>${sp.p.map((q, i) => { const [x, y] = DPOS[((q % 8) + 8) % 8]; return `<circle class="an-dot" data-d="${i}" cx="0" cy="0" r="8" style="transform:translate(${x}px,${y}px);fill:${i === 0 ? 'currentColor' : 'var(--fig-bg,#fff)'}" stroke="currentColor" stroke-width="2.4" vector-effect="non-scaling-stroke"/>`; }).join('')}</svg>`;
  // Jalankan perubahan A → B di dalam panggung (lens).
  function morph(lens, A, B, ops, instant) {
    const set = (sp) => { lens.innerHTML = `<div class="an-lens-in">${sp.sh === 'dotsq' ? dotsSVG(sp) : GEN().svg(sp)}</div>`; return $(lens, '.an-lens-in'); };
    if (instant || RM()) { set(B); return; }
    let el = set(A);
    if (ops[0].t === 'dots') {
      const steps = A.p.map((a, i) => { const k = (((B.p[i] - a) % 8) + 8) % 8; return k <= 4 ? Array.from({ length: k }, () => 1) : Array.from({ length: 8 - k }, () => -1); });
      const cur = A.p.slice(), L = Math.max(...steps.map((s) => s.length));
      for (let s = 0; s < L; s++) later(lens, 350 + s * 420, () => { steps.forEach((st, i) => { if (s < st.length) { cur[i] += st[s]; const [x, y] = DPOS[((cur[i] % 8) + 8) % 8]; const c = lens.querySelector(`[data-d="${i}"]`); if (c) c.style.transform = `translate(${x}px,${y}px)`; } }); });
      return;
    }
    const geo = ops.find((o) => o.t === 'rot' || o.t === 'flipX' || o.t === 'flipY');
    const finish = () => { const e2 = set(B); e2.classList.add('pop'); };
    if (geo && (A.n || 1) === 1) {
      later(lens, 300, () => {
        el.style.transition = 'transform .95s cubic-bezier(.6,.05,.3,1)';
        el.style.transform = geo.t === 'rot' ? `rotate(${geo.d}deg)` : geo.t === 'flipX' ? 'perspective(400px) rotateY(180deg)' : 'perspective(400px) rotateX(180deg)';
      });
      later(lens, 1350, () => { if (ops.length > 1) { el.style.transition = 'opacity .35s'; el.style.opacity = '0'; later(lens, 360, finish); } else { el.style.transition = 'none'; finish(); } });
    } else {
      later(lens, 300, () => { el.style.transition = 'opacity .4s, transform .4s'; el.style.opacity = '0'; el.style.transform = 'scale(.85)'; });
      later(lens, 720, finish);
    }
  }
  function sceneFig(q) {
    const a = q.anim, F = a.frames, n = F.length;
    const strip = (cls) => `<div class="an-strip ${cls}">${F.map((sp, i) => `<div class="an-cell${i === n - 1 ? ' is-q' : ''}" data-i="${i}">${i === n - 1 ? '<div class="an-tile q">?</div>' : tile(sp)}</div>`).join('')}</div>`;
    const html = `${strip(a.k === 'ana' ? 'ana' : '')}<div class="an-lensrow"><div class="an-lens" aria-hidden="true"></div><div class="an-lens-note"></div></div>`;
    const hl = (r, i, j) => { $$(r, '.an-cell').forEach((c) => c.classList.toggle('hi', +c.dataset.i === i || +c.dataset.i === j)); };
    const reveal = (r) => { const c = $(r, '.an-cell.is-q'); c.innerHTML = tile(F[n - 1], 'ans'); c.classList.add('done'); };
    const lensSet = (r, sp) => { $(r, '.an-lens').innerHTML = `<div class="an-lens-in">${sp.sh === 'dotsq' ? dotsSVG(sp) : GEN().svg(sp)}</div>`; };
    const steps = [];
    if (a.k === 'ana') {
      const o1 = derive(F[0], F[1]), d1 = describe(F[0], F[1], o1);
      steps.push({ cap: 'Amati pasangan pertama: apa yang berubah dari gambar 1 ke gambar 2?', ms: 2200, run: (r) => { hl(r, 0, 1); lensSet(r, F[0]); } });
      steps.push({ cap: `Gambar 1 → 2: ${d1}.`, ms: 3200, run: (r, inst) => morph($(r, '.an-lens'), F[0], F[1], o1, inst) });
      steps.push({ cap: 'Sekarang terapkan perubahan yang sama persis pada gambar 3.', ms: 2200, run: (r) => { hl(r, 2, 3); lensSet(r, F[2]); } });
      const o2 = derive(F[2], F[3]);
      steps.push({ cap: `Gambar 3 ${describe(F[2], F[3], o2)}. Itulah jawabannya.`, ms: 3400, run: (r, inst) => { morph($(r, '.an-lens'), F[2], F[3], o2, inst); later(r, inst ? 0 : 1500, () => reveal(r)); } });
      return { html, steps };
    }
    steps.push({ cap: 'Mulai dari gambar pertama. Perhatikan satu atribut per langkah: arah, isi, jumlah, atau posisi titik.', ms: 2400, run: (r) => { hl(r, 0, -1); lensSet(r, F[0]); } });
    for (let i = 0; i + 1 < n; i++) {
      const o = derive(F[i], F[i + 1]), d = describe(F[i], F[i + 1], o), last = i + 2 === n;
      steps.push({ cap: last ? `Pola yang sama berlanjut: gambar ${i + 1} ${d}. Inilah gambar ke-${n}.` : `Gambar ${i + 1} → ${i + 2}: ${d}.`, ms: 3000, run: (r, inst) => { hl(r, i, i + 1); morph($(r, '.an-lens'), F[i], F[i + 1], o, inst); if (last) later(r, inst ? 0 : 1500, () => reveal(r)); } });
    }
    return { html, steps };
  }
  function sceneMat2(q) {
    const a = q.anim, [A, B, C, D] = a.frames;
    const html = `<div class="an-mat2"><div class="an-cell" data-i="0">${tile(A)}</div><div class="an-cell" data-i="1">${tile(B)}</div><div class="an-cell" data-i="2">${tile(C)}</div><div class="an-cell is-q" data-i="3"><div class="an-tile q">?</div></div><span class="an-arr r">→</span><span class="an-arr d">↓</span></div><div class="an-lensrow"><div class="an-lens"></div></div>`;
    const hl = (r, ids) => $$(r, '.an-cell').forEach((c) => c.classList.toggle('hi', ids.includes(+c.dataset.i)));
    return { html, steps: [
      { cap: 'Matriks 2×2 dibaca dari dua arah: ke kanan (baris) dan ke bawah (kolom).', ms: 2400, run: (r) => { hl(r, []); $(r, '.an-lens').innerHTML = `<div class="an-lens-in">${GEN().svg(A)}</div>`; } },
      { cap: `Ke kanan: gambar ${esc(a.row)}.`, ms: 3200, run: (r, inst) => { hl(r, [0, 1]); r.querySelector('.an-arr.r').classList.add('on'); morph($(r, '.an-lens'), A, B, derive(A, B), inst); } },
      { cap: `Ke bawah: ${esc(a.col)}.`, ms: 3200, run: (r, inst) => { hl(r, [0, 2]); r.querySelector('.an-arr.d').classList.add('on'); morph($(r, '.an-lens'), A, C, derive(A, C), inst); } },
      { cap: 'Kotak kanan bawah menerima kedua perubahan: terapkan aturan baris pada gambar kiri bawah.', ms: 3600, run: (r, inst) => { hl(r, [2, 3]); morph($(r, '.an-lens'), C, D, derive(C, D), inst); later(r, inst ? 0 : 1500, () => { const c = $(r, '.an-cell.is-q'); c.innerHTML = tile(D, 'ans'); c.classList.add('done'); }); } },
    ] };
  }
  function sceneMat(q) {
    const a = q.anim, C = a.cells, NM = { circle: 'lingkaran', square: 'persegi', tri: 'segitiga', star: 'bintang', hex: 'segi enam', diamond: 'belah ketupat' };
    const html = `<div class="an-mat">${C.map((sp, i) => `<div class="an-cell${i === 8 ? ' is-q' : ''}" data-i="${i}">${i === 8 ? '<div class="an-tile q">?</div>' : tile(sp)}</div>`).join('')}</div>`;
    const row = (r, k) => $$(r, '.an-cell').forEach((c) => c.classList.toggle('hi', Math.floor(+c.dataset.i / 3) === k));
    const col = (r, k) => $$(r, '.an-cell').forEach((c) => c.classList.toggle('hi', +c.dataset.i % 3 === k));
    const n = (i) => C[i].n || 1, cap = [];
    if (a.rule === 'sum') for (let k = 0; k < 3; k++) cap.push(k < 2 ? `Baris ${k + 1}: ${n(3 * k)} + ${n(3 * k + 1)} = ${n(3 * k + 2)}. Kolom ketiga adalah jumlah dua kolom pertama.` : `Baris 3: ${n(6)} + ${n(7)} = ${n(8)}.`);
    else if (a.rule === 'rowshape_colcount') for (let k = 0; k < 3; k++) cap.push(`Baris ${k + 1}: semuanya ${NM[C[3 * k].sh]}, jumlahnya 1 → 2 → 3.`);
    else if (a.rule === 'latin_rowfill') for (let k = 0; k < 3; k++) cap.push(`Baris ${k + 1}: tiga bentuk berbeda (${[0, 1, 2].map((j) => NM[C[3 * k + j].sh]).join(', ')}), isinya sama.`);
    else for (let k = 0; k < 3; k++) cap.push(`Baris ${k + 1}: isi dan jumlahnya sama (${n(3 * k)} buah); bentuknya mengikuti kolom.`);
    const steps = [0, 1, 2].map((k) => ({ cap: cap[k], ms: 3200, run: (r) => row(r, k) }));
    if (a.rule === 'rowfill_colshape') steps.splice(2, 0, { cap: `Cek per kolom: kolom 3 selalu ${NM[C[2].sh]}.`, ms: 2800, run: (r) => col(r, 2) });
    steps.push({ cap: 'Isi kotak kosong dengan gambar yang memenuhi aturan baris dan kolom sekaligus.', ms: 3000, run: (r) => { row(r, 2); const c = $(r, '.an-cell.is-q'); c.innerHTML = tile(C[8], 'ans'); c.classList.add('done'); } });
    return { html, steps };
  }

  /* ------------------------------ Silogisme: diagram himpunan ------------------------------ */
  // Per template: daftar langkah, tiap langkah menambah lingkaran [indeks term, cx, cy, r] dan tanda × (anggota pasti ada).
  const VENN = [
    { s: [{ c: [[1, 160, 116, 66], [0, 160, 128, 34]] }, { c: [[2, 160, 106, 98]] }], hl: [0] },
    { s: [{ c: [[1, 150, 110, 92], [0, 130, 110, 45]] }, { c: [[2, 208, 110, 58]], x: [[163, 110]] }], hlx: 1 },
    { s: [{ c: [[0, 110, 110, 72], [1, 262, 110, 52]] }, { c: [[2, 110, 116, 34]] }], hl: [2] },
    { s: [{ c: [[0, 92, 110, 56], [1, 248, 110, 60]] }, { c: [[2, 172, 110, 62]], x: [[206, 110]] }], hlx: 1 },
    { s: [{ c: [[1, 112, 110, 76], [0, 112, 118, 38]] }, { c: [[2, 266, 110, 50]] }], hl: [0] },
    { s: [{ c: [[0, 130, 110, 50], [2, 208, 110, 56]], x: [[104, 110]] }, { c: [[1, 140, 110, 98]] }], hlx: 1 },
    { s: [{ c: [[1, 118, 110, 54], [0, 118, 118, 28]] }, { c: [[2, 118, 104, 84]] }, { c: [[3, 272, 110, 40]] }], hl: [0] },
    { s: [{ c: [[0, 150, 110, 38], [3, 216, 110, 46]], x: [[180, 110]] }, { c: [[1, 140, 110, 64]] }, { c: [[2, 134, 106, 94]] }], hlx: 1 },
    { s: [{ c: [[1, 160, 122, 48], [0, 160, 132, 24]] }, { c: [[2, 160, 112, 72]] }, { c: [[3, 160, 104, 96]] }], hl: [0] },
    { s: [{ c: [[1, 160, 110, 96], [0, 112, 112, 36]] }, { c: [[2, 208, 112, 36]] }], alt: { c: [[1, 160, 110, 96], [0, 138, 112, 42], [2, 184, 112, 42]] } },
    { s: [{ c: [[0, 82, 110, 52], [1, 160, 110, 50]], x: [[120, 110]] }, { c: [[2, 238, 110, 52]], x: [[200, 110]] }], alt: { c: [[0, 126, 88, 56], [1, 196, 88, 56], [2, 161, 150, 56]], x: [[161, 82], [184, 128]] } },
    { s: [{ c: [[0, 74, 110, 48], [1, 166, 110, 38]] }, { c: [[2, 258, 110, 46]] }], alt: { c: [[1, 276, 110, 42], [0, 112, 110, 56], [2, 168, 110, 56]] } },
    { s: [{ c: [[1, 140, 110, 86], [0, 104, 110, 34]] }, { c: [[2, 228, 110, 56]], x: [[198, 110]] }], alt: { c: [[1, 140, 110, 86], [0, 150, 110, 40], [2, 216, 110, 56]], x: [[176, 110]] } },
  ];
  const VC = ['var(--brand)', 'var(--orange)', 'var(--green)', 'var(--purple)'];
  const circ = ([i, cx, cy, r], cls = '') => `<g class="an-c ${cls}" data-t="${i}"><circle cx="${cx}" cy="${cy}" r="${r}" style="--c:${VC[i]}"/><text x="${cx}" y="${cy - r + 17}">${'ABCD'[i]}</text></g>`;
  const cross = ([x, y], cls = '') => `<g class="an-x ${cls}"><path d="M${x - 6} ${y - 6}l12 12M${x + 6} ${y - 6}l-12 12"/></g>`;
  function sceneVenn(q) {
    const a = q.anim, V = VENN[a.tpl]; if (!V) return null;
    const legend = `<ul class="an-legend">${a.T.map((t, i) => `<li><b style="background:${VC[i]}">${'ABCD'[i]}</b>${esc(t)}</li>`).join('')}</ul>`;
    const panel = (cls, inner) => `<svg class="an-venn ${cls}" viewBox="0 0 330 220" role="img" aria-label="Diagram himpunan">${inner}</svg>`;
    let main = '';
    V.s.forEach((st, k) => { main += (st.c || []).map((c) => circ(c, `s${k}`)).join('') + (st.x || []).map((x) => cross(x, `s${k}`)).join(''); });
    const alt = V.alt ? panel('alt', V.alt.c.map((c) => circ(c, 'on')).join('') + (V.alt.x || []).map((x) => cross(x, 'on')).join('')) : '';
    const html = `${legend}<div class="an-venns">${panel('main', main)}${alt}</div>`;
    const steps = V.s.map((st, k) => ({ cap: `Premis ${k + 1}: ${esc(a.prem[k])}${(st.x || []).length ? ' Tanda × berarti "pasti ada anggota di daerah ini".' : ''}`, ms: 3600, run: (r) => $$(r, `.s${k}`).forEach((e) => e.classList.add('on')) }));
    if (V.alt) steps.push({ cap: `Hubungan yang ditanyakan bisa digambar dengan lebih dari satu cara, dan kedua diagram sama-sama memenuhi premis. Jadi: <b>${esc(a.ans)}</b>`, ms: 4200, run: (r) => $(r, '.an-venn.alt').classList.add('on') });
    else steps.push({ cap: `Baca hasilnya dari diagram: <b>${esc(a.ans)}</b>`, ms: 4000, run: (r) => { if (V.hl) V.hl.forEach((t) => $$(r, `.an-c[data-t="${t}"]`).forEach((e) => e.classList.add('hl'))); if (V.hlx != null) $$(r, `.an-x.s${V.hlx}`).forEach((e) => e.classList.add('hl')); } });
    return { html, steps };
  }

  /* ------------------------------ Silogisme proposisional ------------------------------ */
  function sceneChain(q) {
    const a = q.anim, N = a.nodes;
    const box = (i, txt) => `<div class="an-node" data-i="${i}"><span class="an-st"></span><span class="an-nt">${esc(cap1(txt))}</span></div>`;
    const arrow = (i, t = 'maka') => `<div class="an-link" data-i="${i}"><span>${t}</span></div>`;
    let html;
    if (a.mode === 'atau') html = `<div class="an-chain atau">${box(0, N[0][0])}<div class="an-link or"><span>atau</span></div>${box(1, N[1][0])}</div>`;
    else html = `<div class="an-chain">${N.map((n, i) => box(i, n[0]) + (i + 1 < N.length ? arrow(i) : '')).join('')}${a.mode === 'konsekuen' ? `<div class="an-node ghost" data-i="x"><span class="an-st">?</span><span class="an-nt">Sebab lain?</span></div>` : ''}</div>`;
    const setN = (r, i, st, txt) => { const n = $(r, `.an-node[data-i="${i}"]`); n.dataset.s = st; $(n, '.an-st').textContent = st === 'y' ? '✓' : st === 'n' ? '✗' : '?'; if (txt) $(n, '.an-nt').textContent = cap1(txt); };
    const lit = (r, i) => $(r, `.an-link[data-i="${i}"]`).classList.add('on');
    const S0 = { cap: 'Gambarkan premis jika–maka sebagai rantai panah. Panah hanya berjalan satu arah.', ms: 2600, run: () => {} };
    const M = {
      ponens: () => [S0, { cap: `Diketahui: ${esc(N[0][0])}. Titik awal rantai terpenuhi.`, ms: 2600, run: (r) => setN(r, 0, 'y') },
        { cap: `Ikuti panah: karena ${esc(N[0][0])}, maka ${esc(N[1][0])}.`, ms: 2600, run: (r) => { lit(r, 0); setN(r, 1, 'y'); } },
        { cap: `Ikuti panah lagi: ${esc(N[2][0])}. Itulah kesimpulannya (modus ponens).`, ms: 3000, run: (r) => { lit(r, 1); setN(r, 2, 'y'); } }],
      tollens: () => [S0, { cap: `Diketahui: ${esc(N[2][1])}. Ujung rantai tidak terjadi.`, ms: 2800, run: (r) => setN(r, 2, 'n', N[2][1]) },
        { cap: `Mundur satu panah: seandainya ${esc(N[1][0])}, ujungnya pasti terjadi. Karena ujungnya tidak terjadi, maka ${esc(N[1][1])}.`, ms: 3600, run: (r) => { $(r, '.an-link[data-i="1"]').classList.add('back'); setN(r, 1, 'n', N[1][1]); } },
        { cap: `Mundur lagi: ${esc(N[0][1])}. Ini modus tollens.`, ms: 3000, run: (r) => { $(r, '.an-link[data-i="0"]').classList.add('back'); setN(r, 0, 'n', N[0][1]); } }],
      konsekuen: () => [S0, { cap: `Diketahui: ${esc(N[1][0])}. Ujung rantai terjadi.`, ms: 2600, run: (r) => setN(r, 1, 'y') },
        { cap: `Panah tidak bisa ditelusuri mundur dari yang terjadi. ${esc(cap1(N[1][0]))} bisa saja disebabkan hal lain, jadi status "${esc(N[0][0])}" tidak dapat dipastikan.`, ms: 4200, run: (r) => { setN(r, 0, 'q'); $(r, '.an-node.ghost').classList.add('on'); } }],
      anteseden: () => [S0, { cap: `Diketahui: ${esc(N[0][1])}. Pangkal rantai tidak terjadi.`, ms: 2600, run: (r) => setN(r, 0, 'n', N[0][1]) },
        { cap: `Panah hanya berlaku saat pangkalnya terjadi. Premis tidak berkata apa-apa untuk keadaan ini, jadi status "${esc(N[1][0])}" tidak dapat dipastikan.`, ms: 4000, run: (r) => setN(r, 1, 'q') }],
      atau: () => [{ cap: 'Pernyataan "atau": paling sedikit satu pilihan pasti terjadi.', ms: 2600, run: () => {} },
        { cap: `Diketahui: ${esc(N[0][1])}. Coret pilihan pertama.`, ms: 2600, run: (r) => setN(r, 0, 'n', N[0][1]) },
        { cap: `Pilihan yang tersisa pasti terjadi: ${esc(N[1][0])}.`, ms: 3000, run: (r) => setN(r, 1, 'y') }],
    };
    return M[a.mode] ? { html, steps: M[a.mode]() } : null;
  }
  function sceneTabel(q) {
    const a = q.anim, rows = [[1, 1], [1, 0], [0, 1], [0, 0]], B = (v) => (v ? 'B' : 'S');
    const imp = (p, qq) => !p || qq, tgt = a.mode === 'ingkaran' ? (p, qq) => p && !qq : (p, qq) => !(!qq) || !p;
    const h4 = a.mode === 'ingkaran' ? 'p dan bukan q' : 'jika bukan q, maka bukan p';
    const html = `<ul class="an-legend"><li><b style="background:var(--brand)">p</b>${esc(a.p[0])}</li><li><b style="background:var(--orange)">q</b>${esc(a.q[0])}</li></ul>
      <table class="an-tt"><thead><tr><th>p</th><th>q</th><th>jika p, maka q</th><th>${h4}</th></tr></thead><tbody>${rows.map(([p, qq]) => `<tr><td>${B(p)}</td><td>${B(qq)}</td><td class="c3" data-v="${B(imp(p, qq))}">${B(imp(p, qq))}</td><td class="c4" data-v="${B(tgt(p, qq))}">${B(tgt(p, qq))}</td></tr>`).join('')}</tbody></table>`;
    return { html, steps: [
      { cap: 'Tabel kebenaran mencoba semua kemungkinan: p dan q masing-masing bisa benar (B) atau salah (S).', ms: 2800, run: () => {} },
      { cap: 'Implikasi "jika p, maka q" hanya SALAH pada satu baris: p terjadi tetapi q tidak.', ms: 3400, run: (r) => $$(r, '.c3').forEach((e) => e.classList.add('on')) },
      { cap: a.mode === 'ingkaran' ? 'Kolom "p dan bukan q" selalu berlawanan dengan implikasinya. Itulah ingkaran.' : 'Kolom kontraposisi selalu sama dengan implikasinya. Karena itu keduanya setara (ekuivalen).', ms: 3800, run: (r) => $$(r, '.c4').forEach((e) => e.classList.add('on')) },
    ] };
  }

  /* ------------------------------ Analitis ------------------------------ */
  const HARI = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  function sceneSeat(q) {
    const a = q.anim, lab = (i) => (a.lay === 'jadwal' ? HARI[i] : a.lay === 'antre' ? `No. ${i + 1}` : `Kursi ${i + 1}`);
    const html = `<div class="an-seats" style="--n:${a.n}">${a.row.map((nm, i) => `<div class="an-seat" data-i="${i}"><span class="an-who" data-n="${esc(nm)}">${esc(nm)}</span><small>${lab(i)}</small></div>`).join('')}</div><div class="an-clue" aria-hidden="true"></div>`;
    const clear = (r) => $$(r, '.an-seat').forEach((s) => s.classList.remove('hi', 'hi2'));
    const steps = [
      { cap: `Siapkan ${a.n} tempat${a.lay === 'baris' ? ', berurutan dari kiri ke kanan' : ''}. Mulailah dari syarat yang paling mengikat.`, ms: 2400, run: () => {} },
      { cap: a.nsol > 1 ? `Salah satu susunan yang memenuhi semua syarat (ada ${a.nsol} kemungkinan):` : 'Satu-satunya susunan yang memenuhi semua syarat:', ms: 2600, run: (r, inst) => $$(r, '.an-who').forEach((w, i) => { w.style.transitionDelay = inst ? '0s' : `${i * 0.12}s`; w.classList.add('on'); }) },
    ];
    a.clues.forEach((c) => steps.push({ cap: `✓ ${esc(c.txt)}`, ms: 2600, run: (r) => {
      clear(r);
      $$(r, '.an-seat').forEach((s) => { const nm = $(s, '.an-who').dataset.n; if (c.who.includes(nm)) s.classList.add('hi'); if (c.at != null && +s.dataset.i === c.at) s.classList.add('hi2'); });
    } }));
    steps.push({ cap: `Jadi ${a.lay === 'jadwal' ? `hari ${HARI[a.seat]}` : a.lay === 'antre' ? `nomor antrean ${a.seat + 1}` : `kursi nomor ${a.seat + 1}`}: <b>${esc(a.ans)}</b>${a.nsol > 1 ? ', sama pada semua susunan yang mungkin' : ''}.`, ms: 3000, run: (r) => { clear(r); $(r, `.an-seat[data-i="${a.seat}"]`).classList.add('ans'); } });
    return { html, steps };
  }
  function sceneRound(q) {
    const a = q.anim, R0 = 82, C = 120;
    const pos = (i) => { const t = (-90 + i * 60) * Math.PI / 180; return [C + R0 * Math.cos(t), C + R0 * Math.sin(t)]; };
    const seats = a.ring.map((nm, i) => { const [x, y] = pos(i), [ax, ay] = [C + (R0 - 22) * Math.cos((-90 + i * 60) * Math.PI / 180), C + (R0 - 22) * Math.sin((-90 + i * 60) * Math.PI / 180)]; return `<g class="an-rs" data-n="${esc(nm)}"><line x1="${x}" y1="${y}" x2="${ax}" y2="${ay}" class="an-face"/><circle cx="${x}" cy="${y}" r="21"/><text x="${x}" y="${y + 4}">${esc(nm)}</text></g>`; }).join('');
    const html = `<svg class="an-round" viewBox="0 0 240 240" role="img" aria-label="Meja bundar"><circle cx="${C}" cy="${C}" r="46" class="an-table"/><text x="${C}" y="${C - 4}" class="an-tl">meja</text><text x="${C}" y="${C + 12}" class="an-tl sm">searah jarum jam ↻</text>${seats}</svg>`;
    const clear = (r) => $$(r, '.an-rs').forEach((s) => s.classList.remove('hi', 'ans'));
    const steps = [
      { cap: 'Semua orang menghadap ke tengah meja (garis pendek menunjukkan arah hadapnya).', ms: 2600, run: () => {} },
      { cap: 'Kunci arah: bagi orang yang menghadap ke tengah, KANAN-nya adalah arah berlawanan jarum jam, dan KIRI-nya searah jarum jam.', ms: 3800, run: (r) => $(r, '.an-round').classList.add('on') },
    ];
    a.clues.forEach((c) => steps.push({ cap: `✓ ${esc(c.txt)}`, ms: 2600, run: (r) => { clear(r); $$(r, '.an-rs').forEach((s) => { if (c.who.includes(s.dataset.n)) s.classList.add('hi'); }); } }));
    steps.push({ cap: `Yang duduk ${a.qt === 'hadap' ? 'berhadapan dengan' : `tepat di sebelah ${a.qt}`} ${esc(a.X)}: <b>${esc(a.ans)}</b>${a.nsol > 1 ? ' (sama pada semua susunan yang mungkin)' : ''}.`, ms: 3200, run: (r) => { clear(r); $$(r, '.an-rs').forEach((s) => { if (s.dataset.n === a.X) s.classList.add('hi'); if (s.dataset.n === a.ans) s.classList.add('ans'); }); } });
    return { html, steps };
  }

  /* ------------------------------ Soal cerita: jalan ------------------------------ */
  const jam = (mins) => { const m = Math.round(mins); return `${String(Math.floor(m / 60) % 24).padStart(2, '0')}.${String(m % 60).padStart(2, '0')}`; };
  const num = (x) => (Math.round(x * 100) / 100).toLocaleString('id-ID');
  function sceneJalan(q) {
    const a = q.anim, W = 300;
    let L, x1, x2, meetT, html;
    if (a.mode === 'papasan') { L = a.S; meetT = a.t; }
    else { L = a.v2 * a.t * 1.15; meetT = a.d + a.t; }
    const X = (km) => 20 + (km / L) * (W - 40);
    html = `<svg class="an-road" viewBox="0 0 ${W} 120" role="img" aria-label="Ilustrasi perjalanan"><rect x="16" y="58" width="${W - 32}" height="24" rx="12" class="an-rd"/><line x1="26" y1="70" x2="${W - 26}" y2="70" class="an-lane"/>
      <text x="20" y="104" class="an-rl">${a.mode === 'papasan' ? 'A' : 'kantor'}</text>${a.mode === 'papasan' ? `<text x="${W - 20}" y="104" class="an-rl">B</text>` : ''}
      <g class="an-car c1"><circle r="8"/><text y="-12">${esc(a.a)}</text></g><g class="an-car c2"><circle r="8"/><text y="25">${esc(a.b)}</text></g>
      <text x="${W / 2}" y="24" class="an-clock">pukul ${jam(a.h0 * 60)}</text></svg>`;
    const place = (r, t) => {
      if (a.mode === 'papasan') { x1 = X(a.v1 * t); x2 = X(a.S - a.v2 * t); }
      else { x1 = X(a.v1 * t); x2 = X(Math.max(0, a.v2 * (t - a.d))); }
      $(r, '.c1').setAttribute('transform', `translate(${x1} 64)`); $(r, '.c2').setAttribute('transform', `translate(${x2} 76)`);
      $(r, '.an-clock').textContent = `pukul ${jam(a.h0 * 60 + t * 60)}`;
    };
    const run = (r, t0, t1, inst) => {
      if (inst || RM()) { place(r, t1); return; }
      const st = performance.now(), D = 2200;
      const f = (now) => { if (!r.isConnected) return; const k = Math.min(1, (now - st) / D); place(r, t0 + (t1 - t0) * k); if (k < 1) requestAnimationFrame(f); };
      requestAnimationFrame(f);
    };
    const steps = a.mode === 'papasan' ? [
      { cap: `Jarak A–B ${num(a.S)} km. ${esc(a.a)} (${a.v1} km/jam) dan ${esc(a.b)} (${a.v2} km/jam) berangkat bersamaan dan saling mendekat.`, ms: 3000, run: (r) => place(r, 0) },
      { cap: `Setiap jam, jarak keduanya berkurang ${a.v1} + ${a.v2} = ${a.v1 + a.v2} km.`, ms: 3200, run: (r, inst) => run(r, 0, a.t * 0.5, inst) },
      { cap: `Mereka bertemu setelah ${num(a.S)} : ${a.v1 + a.v2} = ${num(a.t)} jam, yaitu pukul <b>${jam(a.h0 * 60 + a.t * 60)}</b>.`, ms: 3200, run: (r, inst) => run(r, a.t * 0.5, a.t, inst) },
    ] : [
      { cap: `${esc(a.a)} berangkat lebih dulu dengan kecepatan ${a.v1} km/jam.`, ms: 2600, run: (r) => place(r, 0) },
      { cap: `Saat ${esc(a.b)} berangkat ${num(a.d)} jam kemudian, ${esc(a.a)} sudah unggul ${num(a.v1 * a.d)} km.`, ms: 3200, run: (r, inst) => run(r, 0, a.d, inst) },
      { cap: `${esc(a.b)} lebih cepat ${a.v2 - a.v1} km/jam, jadi jarak ${num(a.v1 * a.d)} km tertutup dalam ${num(a.v1 * a.d)} : ${a.v2 - a.v1} = ${num(a.t)} jam. Menyusul pukul <b>${jam(a.h0 * 60 + meetT * 60)}</b>.`, ms: 3600, run: (r, inst) => run(r, a.d, meetT, inst) },
    ];
    return { html, steps };
  }

  /* ------------------------------ API ------------------------------ */
  function build(q) {
    const k = q.anim && q.anim.k;
    if (k === 'fig' || k === 'ana') return sceneFig(q);
    if (k === 'mat2') return sceneMat2(q);
    if (k === 'mat') return sceneMat(q);
    if (k === 'venn') return sceneVenn(q);
    if (k === 'chain') return sceneChain(q);
    if (k === 'tabel') return sceneTabel(q);
    if (k === 'seat') return sceneSeat(q);
    if (k === 'round') return sceneRound(q);
    if (k === 'jalan') return sceneJalan(q);
    if (q.s === 'TKP') return sceneTKP(q);
    if (q.sub === 'Deret Angka') return sceneDeret(q);
    return null;
  }
  const cache = new WeakMap();
  window.ANIM = {
    has(q) { if (!q) return false; if (!cache.has(q)) { let ok = false; try { ok = !!build(q); } catch (e) { ok = false; } cache.set(q, ok); } return cache.get(q); },
    mount(box, q) { const sc = build(q); if (sc) player(box, sc); },
    build,
  };
})();
