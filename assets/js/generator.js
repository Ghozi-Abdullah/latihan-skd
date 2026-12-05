/* Generator soal TIU numerik & figural.
 * Setiap pemanggilan GEN.make(sub) menghasilkan soal baru lengkap dengan pembahasan.
 * Numerik : Berhitung, Deret Angka, Perbandingan Kuantitatif, Soal Cerita
 * Figural : Figural Serial, Figural Analogi, Penalaran Matriks (digambar sebagai SVG)
 */
(function () {
  'use strict';
  const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
  const lcm = (a, b) => (a * b) / gcd(a, b);
  const fmt = (n) => Number(n).toLocaleString('id-ID', { maximumFractionDigits: 3 });
  const rp = (n) => 'Rp' + Math.round(n).toLocaleString('id-ID');
  let seq = 0;
  const gid = (p) => `g-${p}-${Date.now().toString(36)}${(seq++).toString(36)}${R(100, 999)}`;

  // Lima pilihan unik: jawaban + pengecoh terdekat.
  function numOpts(ans, cands, f = fmt, allowNeg = false) {
    const out = [ans];
    const has = (v) => out.some((x) => Math.abs(x - v) < 1e-9);
    for (const c of cands) {
      if (out.length >= 5) break;
      if (c == null || !isFinite(c)) continue;
      const v = Math.round(c * 1e6) / 1e6;
      if (!allowNeg && v <= 0) continue;
      if (!has(v)) out.push(v);
    }
    let k = 1;
    while (out.length < 5) {
      for (const v of [ans + k, ans - k]) if (out.length < 5 && !has(v) && (allowNeg || v > 0)) out.push(v);
      k++;
    }
    return out.map(f);
  }
  const Q = (sub, q, o, p, extra) => Object.assign({ id: gid(sub.slice(0, 3).toLowerCase()), sub, q, o, a: 0, p, gen: true }, extra || {});

  /* ======================= DERET ANGKA ======================= */
  const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const PRIMA = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73];
  function deretBaru(type) {
    if (type === 'huruf') {
      const v = pick(['tetap', 'seling', 'naik']);
      let idx = [], ans, p, step = 1;
      if (v === 'tetap') { const k = R(2, 5), a = R(0, Math.max(0, 25 - 5 * k)); for (let i = 0; i < 5; i++) idx.push(a + i * k); ans = a + 5 * k; step = k; p = `Posisi huruf (A = 1, B = 2, …): ${idx.map((x) => `${ABC[x]}(${x + 1})`).join(', ')}.\nSelalu melompat ${k} huruf (+${k}). Berikutnya: ${ans + 1 - k} + ${k} = ${ans + 1} → ${ABC[ans]}.`; }
      else if (v === 'seling') { const a1 = R(0, 4), k1 = R(2, 4), a2 = R(12, 16), k2 = pick([1, 2, 3]); for (let i = 0; i < 6; i++) idx.push(i % 2 === 0 ? a1 + (i / 2) * k1 : a2 + ((i - 1) / 2) * k2); ans = a1 + 3 * k1; step = k1; const od = idx.filter((_, i) => i % 2 === 0), ev = idx.filter((_, i) => i % 2 === 1); p = `Ada dua deret huruf yang berselang-seling.\nUrutan ganjil: ${od.map((x) => ABC[x]).join(', ')} (lompat ${k1}).\nUrutan genap: ${ev.map((x) => ABC[x]).join(', ')} (lompat ${k2}).\nHuruf ke-7 milik urutan ganjil: ${ABC[od[2]]} + ${k1} → ${ABC[ans]}.`; }
      else { const a = R(0, 5), d0 = 1; let x = a; idx.push(x); for (let i = 1; i < 5; i++) { x += d0 + i - 1; idx.push(x); } ans = x + d0 + 4; step = 1; p = `Posisi huruf: ${idx.map((y) => `${ABC[y]}(${y + 1})`).join(', ')}.\nSelisihnya bertambah: +1, +2, +3, +4. Berikutnya +5: ${ABC[x]} → ${ABC[ans]}.`; }
      if (ans > 25 || ans < 0) return deretBaru('huruf');
      const cand = [ans + 1, ans - 1, ans + step, ans - step, ans + 2, ans - 2].filter((y) => y >= 0 && y <= 25 && y !== ans);
      const o = [ABC[ans]]; for (const y of cand) if (o.length < 5 && !o.includes(ABC[y])) o.push(ABC[y]);
      for (let y = 0; o.length < 5; y++) if (!o.includes(ABC[y])) o.push(ABC[y]);
      return Q('Deret Angka', `Huruf berikutnya dari deret di bawah ini adalah…\n**${idx.map((y) => ABC[y]).join(',  ')},  …**`, o, p + `\nTips: tulis nomor urut huruf (A = 1 sampai Z = 26) supaya polanya kelihatan.`);
    }
    if (type === 'altpm') {
      const a = R(4, 9), b = R(1, a - 2), t0 = R(5, 30), terms = [t0];
      for (let i = 1; i < 7; i++) terms.push(i % 2 ? terms[i - 1] + a : terms[i - 1] - b);
      const ans = terms[6] + a;
      return Q('Deret Angka', `Bilangan berikutnya dari deret di bawah ini adalah…\n**${terms.join(',  ')},  …**`, numOpts(ans, [terms[6] - b, ans + 1, ans - a + b, ans + b, ans - 1]),
        `Polanya bergantian: +${a}, lalu −${b}, lalu +${a}, −${b}, dan seterusnya.\nOperasi berikutnya +${a}: ${terms[6]} + ${a} = ${ans}.`);
    }
    if (type === 'prima') {
      const i0 = R(0, 12), c = pick([0, 0, 1, 2, 3]), terms = PRIMA.slice(i0, i0 + 5).map((x) => x + c);
      const ans = PRIMA[i0 + 5] + c;
      return Q('Deret Angka', `Bilangan berikutnya dari deret di bawah ini adalah…\n**${terms.join(',  ')},  …**`, numOpts(ans, [ans + 2, ans - 2, ans + 1, PRIMA[i0 + 6] + c, terms[4] + (terms[4] - terms[3])]),
        `Deret ini adalah bilangan prima berurutan${c ? ` ditambah ${c}` : ''}: ${PRIMA.slice(i0, i0 + 5).join(', ')}${c ? ` (masing-masing + ${c})` : ''}.\nBilangan prima berikutnya ${PRIMA[i0 + 5]}${c ? `, ditambah ${c} = ${ans}` : ''}.\nTips: kalau selisihnya tidak beraturan (2, 4, 2, 4, 6, …), curigai bilangan prima.`);
    }
    // duakosong: dua bilangan hilang
    const d1 = R(2, 7), d2 = pick([-3, -2, 2, 3, 4, 5]), a1 = R(3, 20), a2 = R(20, 50);
    const t = []; for (let i = 0; i < 8; i++) t.push(i % 2 === 0 ? a1 + (i / 2) * d1 : a2 + ((i - 1) / 2) * d2);
    if (t.some((x) => x <= 0)) return deretBaru('duakosong');
    const holes = [3, 6]; const show = t.map((x, i) => (holes.includes(i) ? '…' : x));
    const ans = `${t[3]} dan ${t[6]}`;
    const alt = [`${t[3] + d2} dan ${t[6]}`, `${t[3]} dan ${t[6] + d1}`, `${t[2] + d1} dan ${t[5] + d2}`, `${t[3] - d2} dan ${t[6] - d1}`, `${t[3]} dan ${t[6] - d1}`, `${t[3] + 1} dan ${t[6] + 1}`];
    const o = [ans]; for (const x of alt) if (o.length < 5 && !o.includes(x)) o.push(x);
    return Q('Deret Angka', `Dua bilangan yang tepat untuk mengisi titik-titik pada deret berikut adalah…\n**${show.join(',  ')}**`, o,
      `Ada dua deret yang berselang-seling.\nUrutan ganjil: ${t.filter((_, i) => i % 2 === 0).join(', ')} (${d1 > 0 ? '+' : ''}${d1}).\nUrutan genap: ${t.filter((_, i) => i % 2 === 1).join(', ')} (${d2 > 0 ? '+' : ''}${d2}).\nTitik pertama (urutan ke-4, genap) = ${t[3]}; titik kedua (urutan ke-7, ganjil) = ${t[6]}.`);
  }
  function deret() {
    const type = pick(['arit', 'geo', 'tingkat', 'seling', 'kalitambah', 'kuadrat', 'fibo', 'huruf', 'huruf', 'altpm', 'prima', 'duakosong']);
    if (['huruf', 'altpm', 'prima', 'duakosong'].includes(type)) return deretBaru(type);
    let terms = [], ans, p, step;
    if (type === 'arit') {
      let a = R(2, 40), d = pick([3, 4, 5, 6, 7, 8, 9, 11, 12, 13]);
      if (Math.random() < 0.3) { a = R(90, 160); d = -d; }
      for (let i = 0; i < 6; i++) terms.push(a + i * d);
      ans = a + 6 * d; step = Math.abs(d);
      p = `Selisih antarsuku tetap ${d > 0 ? '+' : '−'}${Math.abs(d)} (deret aritmetika).\nSuku berikutnya: ${terms[5]} ${d > 0 ? '+' : '−'} ${Math.abs(d)} = ${ans}.`;
      if (ans <= 0) return deret();
    } else if (type === 'geo') {
      const r = pick([2, 2, 3]); const a = r === 3 ? R(1, 3) : R(1, 6);
      for (let i = 0; i < 5; i++) terms.push(a * r ** i);
      ans = a * r ** 5; step = terms[4];
      p = `Setiap suku dikali ${r} (deret geometri).\nSuku berikutnya: ${terms[4]} × ${r} = ${ans}.`;
    } else if (type === 'tingkat') {
      const a = R(1, 20), d0 = R(1, 5), c = R(1, 4); terms = [a];
      const diffs = [];
      for (let i = 0; i < 5; i++) { diffs.push(d0 + i * c); terms.push(terms[i] + d0 + i * c); }
      const nd = d0 + 5 * c; ans = terms[5] + nd; step = c;
      p = `Selisih antarsuku: ${diffs.join(', ')} → selisihnya bertambah ${c} (deret bertingkat).\nSelisih berikutnya ${nd}, jadi ${terms[5]} + ${nd} = ${ans}.`;
    } else if (type === 'seling') {
      const a1 = R(1, 20), d1 = R(2, 6), a2 = R(25, 60), d2 = pick([-5, -4, -3, 2, 3, 4, 5, 6]);
      for (let i = 0; i < 7; i++) terms.push(i % 2 === 0 ? a1 + (i / 2) * d1 : a2 + ((i - 1) / 2) * d2);
      ans = a2 + 3 * d2; step = Math.abs(d2);
      const odd = terms.filter((_, i) => i % 2 === 0), even = terms.filter((_, i) => i % 2 === 1);
      p = `Ada dua deret yang berselang-seling.\nSuku ganjil: ${odd.join(', ')} (${d1 > 0 ? '+' : ''}${d1}).\nSuku genap: ${even.join(', ')} (${d2 > 0 ? '+' : ''}${d2}).\nSuku ke-8 termasuk suku genap: ${even[2]} ${d2 > 0 ? '+' : '−'} ${Math.abs(d2)} = ${ans}.`;
    } else if (type === 'kalitambah') {
      const k = pick([2, 2, 3]), m = R(1, 5), a = k === 3 ? R(1, 4) : R(1, 6);
      terms = [a];
      for (let i = 1; i < 6; i++) terms.push(i % 2 === 1 ? terms[i - 1] * k : terms[i - 1] + m);
      ans = terms[5] + m; step = m + 1;
      p = `Polanya bergantian: ×${k}, lalu +${m}, lalu ×${k}, +${m}, dan seterusnya.\nOperasi terakhir pada suku keenam adalah ×${k}, jadi berikutnya +${m}: ${terms[5]} + ${m} = ${ans}.`;
    } else if (type === 'kuadrat') {
      const n = R(1, 7), c = pick([-1, 0, 1, 2, 3]);
      for (let i = 0; i < 5; i++) terms.push((n + i) ** 2 + c);
      ans = (n + 5) ** 2 + c; step = 2 * (n + 5) - 1;
      const cs = c === 0 ? '' : (c > 0 ? ` + ${c}` : ` − ${-c}`);
      const cd = c === 0 ? '' : (c > 0 ? ` ditambah ${c}` : ` dikurangi ${-c}`);
      p = `Suku-sukunya adalah bilangan kuadrat berurutan${cd}: ${terms.map((_, i) => `${n + i}²${cs}`).join(', ')}.\nSuku berikutnya: ${n + 5}²${cs} = ${ans}.`;
    } else {
      const a = R(1, 5), b = R(2, 8); terms = [a, b];
      for (let i = 2; i < 6; i++) terms.push(terms[i - 1] + terms[i - 2]);
      ans = terms[4] + terms[5]; step = terms[4];
      p = `Setiap suku adalah jumlah dua suku sebelumnya (pola Fibonacci).\nSuku berikutnya: ${terms[4]} + ${terms[5]} = ${ans}.`;
    }
    const o = numOpts(ans, [ans + step, ans - step, ans + 1, ans - 1, ans + 2 * step, ans + 2], fmt);
    return Q('Deret Angka', `Bilangan berikutnya dari deret di bawah ini adalah…\n**${terms.join(',  ')},  …**`, o, p);
  }

  /* ======================= BERHITUNG ======================= */
  const FRACS = [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [2, 5], [3, 5], [5, 6], [3, 8], [5, 8]];
  function fracStr(n, d) {
    const g = gcd(n, d); n /= g; d /= g;
    if (d === 1) return String(n);
    const neg = n < 0; n = Math.abs(n);
    const w = Math.floor(n / d), r = n % d;
    return (neg ? '−' : '') + (w ? `${w} ${r}/${d}` : `${r}/${d}`);
  }
  function berhitung() {
    const type = pick(['persen', 'desimal', 'akar', 'campur', 'pecahan', 'persenDari', 'persenSama', 'satuan']);
    if (type === 'persenSama') {
      let a, b, c, x;
      do { a = pick([10, 12, 15, 20, 25, 30, 35, 40, 45, 60, 75]); b = 20 * R(3, 40); c = pick([5, 8, 12, 15, 16, 20, 24, 25, 30, 40, 50]); x = (a * b) / c; } while (!Number.isInteger(x) || a === c || x > 5000);
      return Q('Berhitung', `${a}% dari ${fmt(b)} sama dengan ${c}% dari…`, numOpts(x, [(c * b) / a, x * 10, x / 10, x + c, x - a].filter((v) => v > 0)),
        `${a}% × ${fmt(b)} = ${fmt((a * b) / 100)}.\n${c}% × n = ${fmt((a * b) / 100)} → n = ${fmt((a * b) / 100)} × 100 : ${c} = ${fmt(x)}.\nTrik cepat: n = ${a} × ${fmt(b)} : ${c}.`);
    }
    if (type === 'satuan') {
      const U = { lusin: 12, kodi: 20, gros: 144, rim: 500 };
      const [u1, u2] = pick([['gros', 'lusin'], ['kodi', 'lusin'], ['gros', 'kodi'], ['lusin', 'kodi']]);
      const item = { gros: 'pensil', lusin: 'gelas', kodi: 'kain' }[u1] || 'buku';
      let a, b, sisa;
      do { a = R(2, 9); b = R(2, 30); sisa = a * U[u1] - b * U[u2]; } while (sisa <= 0 || sisa > 1000);
      return Q('Berhitung', `Sebuah toko membeli ${a} ${u1} ${item} dan menjual ${b} ${u2} di antaranya. Sisa ${item} di toko adalah… buah.`,
        numOpts(sisa, [sisa + U[u2], sisa - U[u2], a * U[u2] - b * U[u1] > 0 ? a * U[u2] - b * U[u1] : sisa + 2 * U[u2], sisa + 12, Math.abs(a - b) * U[u1]].filter((v) => v > 0)),
        `1 lusin = 12, 1 kodi = 20, 1 gros = 144, 1 rim = 500.\nDibeli: ${a} × ${U[u1]} = ${a * U[u1]} buah. Dijual: ${b} × ${U[u2]} = ${b * U[u2]} buah.\nSisa: ${a * U[u1]} − ${b * U[u2]} = ${sisa} buah.`);
    }
    if (type === 'persen') {
      const pc = pick([5, 10, 12.5, 15, 20, 25, 30, 40, 45, 60, 75]);
      const A = 40 * R(2, 20), [n, d] = pick(FRACS), B = d * R(3, 30);
      const x = (pc * A) / 100, y = (n * B) / d, ans = x + y;
      return Q('Berhitung', `Hasil dari ${fmt(pc)}% × ${fmt(A)} + ${n}/${d} × ${fmt(B)} adalah…`,
        numOpts(ans, [ans + 10, ans - 10, x + B, ans + 5, ans - 5, ans + d]),
        `${fmt(pc)}% × ${fmt(A)} = ${fmt(x)}\n${n}/${d} × ${fmt(B)} = ${fmt(y)}\nJumlah: ${fmt(x)} + ${fmt(y)} = ${fmt(ans)}.\nTips: hafalkan 12,5% = 1/8, 25% = 1/4, 75% = 3/4 agar cepat.`);
    }
    if (type === 'desimal') {
      const a = pick([0.125, 0.25, 0.5, 0.75, 1.5, 2.5]), b = 8 * R(2, 12);
      const dv = pick([0.2, 0.25, 0.5]), q = R(4, 40), c = q * dv;
      const ans = a * b + q;
      return Q('Berhitung', `Hasil dari ${fmt(a)} × ${fmt(b)} + ${fmt(c)} : ${fmt(dv)} adalah…`,
        numOpts(ans, [a * b + c * dv, ans + 4, ans - 4, ans + 2, a * b + c], fmt),
        `Kerjakan perkalian dan pembagian lebih dulu.\n${fmt(a)} × ${fmt(b)} = ${fmt(a * b)}\n${fmt(c)} : ${fmt(dv)} = ${fmt(c)} × ${fmt(1 / dv)} = ${fmt(q)}\nJumlah: ${fmt(a * b)} + ${fmt(q)} = ${fmt(ans)}.`);
    }
    if (type === 'akar') {
      const n = R(11, 25), y = R(11, 19), z = R(2, 5), ans = n + y * y - z ** 3;
      return Q('Berhitung', `Hasil dari √${n * n} + ${y}² − ${z}³ adalah…`,
        numOpts(ans, [ans + 10, ans - 10, n + y * y - z * 3, ans + 2, ans - 2]),
        `√${n * n} = ${n}; ${y}² = ${y * y}; ${z}³ = ${z ** 3}.\n${n} + ${y * y} − ${z ** 3} = ${ans}.\nTips: hafalkan kuadrat 11–25 dan pangkat tiga 1–10.`);
    }
    if (type === 'campur') {
      let a, b, c, d, r;
      do { d = R(3, 9); r = R(12, 60); a = R(12, 30); b = R(3, 9); c = a * b - r * d; } while (c <= 0 || c > 400);
      return Q('Berhitung', `Hasil dari (${a} × ${b} − ${c}) : ${d} adalah…`,
        numOpts(r, [r + 1, r - 1, r + 2, r - 2, r + d]),
        `Kerjakan isi kurung dulu: ${a} × ${b} = ${a * b}; ${a * b} − ${c} = ${a * b - c}.\nLalu ${a * b - c} : ${d} = ${r}.`);
    }
    if (type === 'pecahan') {
      const dens = [2, 3, 4, 6, 8, 12];
      const d1 = pick(dens), d2 = pick(dens), d3 = pick(dens);
      const n1 = R(1, d1 - 1) || 1, n2 = R(1, d2 - 1) || 1, n3 = R(1, d3 - 1) || 1;
      const L = lcm(lcm(d1, d2), d3);
      const num = n1 * (L / d1) + n2 * (L / d2) - n3 * (L / d3);
      if (num <= 0) return berhitung();
      const ansS = fracStr(num, L);
      const wrong = [fracStr(n1 + n2 - n3 > 0 ? n1 + n2 - n3 : 1, d1 + d2 + d3), fracStr(num + 1, L), fracStr(Math.max(1, num - 1), L), fracStr(num + 2, L), fracStr(num, L * 2), fracStr(num + L, L)];
      const o = [ansS]; for (const w of wrong) if (o.length < 5 && !o.includes(w)) o.push(w);
      let k = 3; while (o.length < 5) { const w = fracStr(num + k, L); if (!o.includes(w)) o.push(w); k++; }
      return Q('Berhitung', `Hasil dari ${n1}/${d1} + ${n2}/${d2} − ${n3}/${d3} adalah…`, o,
        `Samakan penyebut dengan KPK ${d1}, ${d2}, ${d3} = ${L}.\n${n1}/${d1} = ${n1 * (L / d1)}/${L}; ${n2}/${d2} = ${n2 * (L / d2)}/${L}; ${n3}/${d3} = ${n3 * (L / d3)}/${L}.\n${n1 * (L / d1)} + ${n2 * (L / d2)} − ${n3 * (L / d3)} = ${num}, jadi hasilnya ${num}/${L} = ${ansS}.`);
    }
    // persenDari
    const pc = pick([5, 12.5, 15, 20, 25, 35, 40, 60, 75, 80]), whole = 40 * R(2, 25), part = (pc * whole) / 100;
    return Q('Berhitung', `${fmt(part)} adalah berapa persen dari ${fmt(whole)}?`,
      numOpts(pc, [pc + 5, pc - 5, pc * 2, pc / 2, pc + 10], (v) => fmt(v) + '%'),
      `Persentase = bagian : keseluruhan × 100%\n= ${fmt(part)} : ${fmt(whole)} × 100% = ${fmt(pc)}%.`);
  }

  /* ================== PERBANDINGAN KUANTITATIF ================== */
  // Format 5 pilihan seperti di tes: P > Q, P < Q, P = Q, satu relasi khusus, tidak dapat ditentukan.
  // Relasi khusus dipilih agar PASTI salah kecuali soal tipe 'relasi', sehingga hanya ada satu jawaban benar.
  const PK_ND = `Hubungan P dan Q tidak dapat ditentukan`;
  const PK = [`P > Q`, `P < Q`, `P = Q`, '', PK_ND];
  const rel = (P, Qv) => (Math.abs(P - Qv) < 1e-9 ? 2 : P > Qv ? 0 : 1);
  // Kandidat relasi pengecoh; dipakai hanya yang SALAH untuk semua kemungkinan nilai (vals).
  const RELS = [['2P = Q', (P, Q) => 2 * P === Q], ['P = 2Q', (P, Q) => P === 2 * Q], ['P = Q + 1', (P, Q) => P === Q + 1], ['P = Q − 1', (P, Q) => P === Q - 1], ['3P = Q', (P, Q) => 3 * P === Q], ['P = 3Q', (P, Q) => P === 3 * Q], ['P + Q = 0', (P, Q) => P + Q === 0]];
  function pkQ(q, idx, p, relText, vals) {
    if (idx === 3 && !relText) idx = 4; // tanpa relasi khusus: 3 berarti tidak dapat ditentukan
    const ok = RELS.filter(([, f]) => !(vals || []).some(([P, Qv]) => Math.abs(P - Qv) < 1e-12 ? f(P, Qv) : f(+P.toFixed(9), +Qv.toFixed(9))));
    const R4 = relText || pick(ok.length ? ok : RELS)[0];
    return Q('Perbandingan Kuantitatif', q, [`P > Q`, `P < Q`, `P = Q`, R4, PK_ND], p, { a: idx, fixed: true });
  }
  function perbandingan() {
    const type = pick(['persen', 'persamaan', 'rerata', 'kuadrat', 'pecahan', 'akar', 'relasi', 'tiga', 'tiga', 'syarat', 'domain', 'cacah']);
    if (type === 'syarat') {
      const S = R(7, 14), k = pick([2, 3, 4]), pairs = [];
      for (let y = 1; 2 * y < S; y++) pairs.push([S - y, y]);
      const rels = pairs.map(([x, y]) => rel(x * x, k * y * y)), same = rels.every((r) => r === rels[0]);
      const idx = same ? rels[0] : 4;
      const tbl = pairs.map(([x, y], i) => `(${x}, ${y}): P = ${x * x}, Q = ${k * y * y} → ${PK[rels[i]]}`).join('\n');
      return pkQ(`x dan y bilangan bulat positif, x + y = ${S}, dan x > y.\nP = x²\nQ = ${k}y²\nHubungan yang tepat antara P dan Q adalah…`, idx,
        `Daftar semua pasangan (x, y) yang memenuhi syarat:\n${tbl}\n` + (same ? `Semua pasangan memberi hasil yang sama, jadi ${PK[idx]}.` : `Hasilnya berbeda-beda bergantung pasangan, jadi hubungan P dan Q tidak dapat ditentukan.`) + `\nTips: soal bersyarat harus diuji pada SEMUA kemungkinan, bukan satu contoh saja.`,
        null, pairs.map(([x, y]) => [x * x, k * y * y]));
    }
    if (type === 'domain') {
      const c = pick(['gt1', 'antara', 'neg', 'bebas']);
      const cond = { gt1: 'x > 1', antara: '0 < x < 1', neg: 'x < 0', bebas: 'x bilangan real' }[c];
      const idx = { gt1: 1, antara: 0, neg: 0, bebas: 4 }[c];
      const ex = { gt1: [[2, 4, 8], [3, 9, 27]], antara: [['0,5', '0,25', '0,125']], neg: [['−2', '4', '−8']], bebas: [[2, 4, 8], ['0,5', '0,25', '0,125']] }[c];
      const vals = { gt1: [[4, 8], [9, 27]], antara: [[0.25, 0.125]], neg: [[4, -8]], bebas: [[4, 8], [0.25, 0.125], [1, 1]] }[c];
      return pkQ(`${cond}\nP = x²\nQ = x³\nHubungan yang tepat antara P dan Q adalah…`, idx,
        `Uji dengan contoh: ${ex.map(([x, a, b]) => `x = ${x} → P = ${a}, Q = ${b}`).join('; ')}.\n` +
        { gt1: 'Untuk x > 1, setiap kali dikalikan x nilainya bertambah besar, jadi x³ > x² → P < Q.', antara: 'Untuk 0 < x < 1, mengalikan dengan x justru memperkecil, jadi x³ < x² → P > Q.', neg: 'Untuk x < 0, x² selalu positif sedangkan x³ negatif, jadi P > Q.', bebas: 'Tanpa batasan, x > 1 memberi P < Q, 0 < x < 1 memberi P > Q, dan x = 1 memberi P = Q. Jadi hubungan P dan Q tidak dapat ditentukan.' }[c] +
        `\nJebakan: menguji satu angka bulat saja (misalnya x = 2) lalu langsung menyimpulkan.`, null, vals);
    }
    if (type === 'cacah') {
      const isP = (n) => { if (n < 2) return false; for (let i = 2; i * i <= n; i++) if (n % i === 0) return false; return true; };
      let a, b, k, c, d, P, Qv;
      do {
        a = 10 * R(1, 8); b = a + 10 * R(2, 3); k = pick([6, 7, 8, 9, 11, 12]); c = 10 * R(2, 10); d = c + 10 * R(4, 8);
        P = 0; for (let n = a + 1; n < b; n++) if (isP(n)) P++;
        Qv = 0; for (let n = c + 1; n < d; n++) if (n % k === 0) Qv++;
      } while (c % k === 0 || d % k === 0);
      const primes = []; for (let n = a + 1; n < b; n++) if (isP(n)) primes.push(n);
      const mult = []; for (let n = c + 1; n < d; n++) if (n % k === 0) mult.push(n);
      return pkQ(`P = banyaknya bilangan prima di antara ${a} dan ${b}\nQ = banyaknya kelipatan ${k} di antara ${c} dan ${d}\nHubungan yang tepat antara P dan Q adalah…`, rel(P, Qv),
        `Bilangan prima di antara ${a} dan ${b}: ${primes.join(', ')} → P = ${P}.\nKelipatan ${k} di antara ${c} dan ${d}: ${mult.join(', ')} → Q = ${Qv}.\nJadi ${PK[rel(P, Qv)]}.\nTips: untuk mengecek prima, cukup coba bagi dengan 2, 3, 5, dan 7 (untuk bilangan di bawah 121).`, null, [[P, Qv]]);
    }
    if (type === 'relasi') {
      const k = pick([2, 3, 4]), a = R(1, 6), v = pick(['x', 'y', 'n']);
      return pkQ(`${v} adalah bilangan real (bisa positif, nol, atau negatif).\nP = ${k}${v} + ${k * a}\nQ = ${v} + ${a}\nHubungan yang tepat antara P dan Q adalah…`, 3,
        `Faktorkan P: ${k}${v} + ${k * a} = ${k}(${v} + ${a}) = ${k}Q. Jadi P = ${k}Q selalu benar.\nP > Q atau P < Q tidak pasti, karena bergantung pada tanda ${v} + ${a} (misalnya ${v} = 0 → P > Q, ${v} = −${a + 1} → P < Q).\nKarena hubungan P = ${k}Q pasti berlaku, jawabannya bukan "tidak dapat ditentukan".`, `P = ${k}Q`);
    }
    if (type === 'tiga') {
      let P, Qv, Rv, ps, qs, rs;
      do {
        const a = pick([15, 20, 25, 30, 40, 45, 60, 75]), b = 20 * R(3, 12);
        const [n, d] = pick([[1, 4], [3, 4], [2, 5], [3, 5], [3, 8], [5, 8], [2, 3]]), e = d * R(6, 30);
        const dc = pick([0.2, 0.3, 0.4, 0.6, 0.75, 1.2, 1.5]), f = 10 * R(3, 15);
        P = (a * b) / 100; Qv = (n * e) / d; Rv = Math.round(dc * f * 100) / 100;
        ps = `${a}% × ${fmt(b)}`; qs = `${n}/${d} × ${fmt(e)}`; rs = `${fmt(dc)} × ${fmt(f)}`;
      } while (new Set([P, Qv, Rv]).size < 3 || Math.max(P, Qv, Rv) - Math.min(P, Qv, Rv) < 2);
      const vals = { P, Q: Qv, R: Rv };
      const order = Object.keys(vals).sort((x, y) => vals[y] - vals[x]);
      const ordStr = (o) => o.join(' > ');
      const perms = [['P', 'Q', 'R'], ['P', 'R', 'Q'], ['Q', 'P', 'R'], ['Q', 'R', 'P'], ['R', 'P', 'Q'], ['R', 'Q', 'P']].filter((o) => ordStr(o) !== ordStr(order));
      const o = [ordStr(order), ...shuffle(perms).slice(0, 4).map(ordStr)];
      return Q('Perbandingan Kuantitatif', `P = ${ps}\nQ = ${qs}\nR = ${rs}\nUrutan nilai dari yang terbesar adalah…`, o,
        `P = ${ps} = ${fmt(P)}\nQ = ${qs} = ${fmt(Qv)}\nR = ${rs} = ${fmt(Rv)}\nUrutan dari yang terbesar: ${order.map((x) => `${x} (${fmt(vals[x])})`).join(' > ')}.\nTips: ubah semua ke bentuk yang sama (desimal atau pecahan) sebelum membandingkan.`);
    }
    if (type === 'persen') {
      const a = pick([12, 15, 18, 20, 24, 25, 30, 35, 40, 45]), b = pick([40, 60, 80, 120, 150, 160, 200, 240]);
      const sym = Math.random() < 0.5; const a2 = sym ? a : a + pick([-5, 5, 10]);
      const P = (a * b) / 100, Qv = (b * a2) / 100;
      return pkQ(`P = ${a}% dari ${b}\nQ = ${b}% dari ${a2}\nHubungan yang tepat antara P dan Q adalah…`, rel(P, Qv),
        `P = ${a}/100 × ${b} = ${fmt(P)}\nQ = ${b}/100 × ${a2} = ${fmt(Qv)}\nJadi ${PK[rel(P, Qv)]}.${sym ? '\nTrik: a% dari b selalu sama dengan b% dari a.' : ''}`, null, [[P, Qv]]);
    }
    if (type === 'persamaan') {
      const x = R(2, 15), y = pick([x, x, R(2, 15)]), a = R(2, 6), b = R(1, 12), c = R(2, 6), e = R(1, 12);
      return pkQ(`${a}x − ${b} = ${a * x - b}\n${c}y + ${e} = ${c * y + e}\nP = x, Q = y\nHubungan yang tepat antara P dan Q adalah…`, rel(x, y),
        `${a}x = ${a * x - b} + ${b} = ${a * x} → x = ${x}\n${c}y = ${c * y + e} − ${e} = ${c * y} → y = ${y}\nJadi ${PK[rel(x, y)]}.`, null, [[x, y]]);
    }
    if (type === 'rerata') {
      let d; do { d = Array.from({ length: 5 }, () => R(2, 20)); } while (d.reduce((s, v) => s + v, 0) % 5 !== 0);
      const mean = d.reduce((s, v) => s + v, 0) / 5, srt = d.slice().sort((x, y) => x - y), med = srt[2];
      return pkQ(`Data: ${d.join(', ')}\nP = rata-rata data\nQ = median data\nHubungan yang tepat antara P dan Q adalah…`, rel(mean, med),
        `Rata-rata = (${d.join(' + ')}) : 5 = ${d.reduce((s, v) => s + v, 0)} : 5 = ${fmt(mean)}.\nData terurut: ${srt.join(', ')} → median = ${med}.\nJadi ${PK[rel(mean, med)]}.`, null, [[mean, med]]);
    }
    if (type === 'kuadrat') {
      const n = R(3, 9), m = R(1, n - 1), positive = Math.random() < 0.45;
      if (positive) {
        return pkQ(`x² = ${n * n} dan x > 0\nP = x\nQ = ${m}\nHubungan yang tepat antara P dan Q adalah…`, 0,
          `x² = ${n * n} → x = ${n} atau x = −${n}. Karena x > 0, maka x = ${n}.\nP = ${n} dan Q = ${m}, jadi P > Q.`, null, [[n, m]]);
      }
      return pkQ(`x² = ${n * n}\nP = x\nQ = ${m}\nHubungan yang tepat antara P dan Q adalah…`, 3,
        `x² = ${n * n} → x = ${n} atau x = −${n}.\nJika x = ${n}, P > Q; jika x = −${n}, P < Q.\nKarena tidak ada keterangan tanda x, hubungan P dan Q tidak dapat ditentukan.`, null, [[n, m], [-n, m]]);
    }
    if (type === 'pecahan') {
      const [n, d] = pick([[5, 8], [3, 4], [2, 3], [7, 8], [3, 5], [4, 5], [5, 6], [1, 3], [3, 8], [7, 12]]);
      const v = n / d; const qv = pick([Math.round(v * 100 + pick([-3, -2, 2, 3])) / 100, Math.round(v * 1000) / 1000 === v ? v : Math.round(v * 100) / 100]);
      return pkQ(`P = ${n}/${d}\nQ = ${fmt(qv)}\nHubungan yang tepat antara P dan Q adalah…`, rel(v, qv),
        `${n}/${d} = ${fmt(Math.round(v * 10000) / 10000)}${Number.isInteger(v * 1000) ? '' : '…'}\nBandingkan dengan Q = ${fmt(qv)}, jadi ${PK[rel(v, qv)]}.`, null, [[v, qv]]);
    }
    // akar
    const k = R(4, 12), off = pick([-3, -1, 0, 1, 3]), inside = k * k + off;
    return pkQ(`P = √${inside}\nQ = ${k}\nHubungan yang tepat antara P dan Q adalah…`, rel(Math.sqrt(inside), k),
      `${k}² = ${k * k}. Karena ${inside} ${off > 0 ? '>' : off < 0 ? '<' : '='} ${k * k}, maka √${inside} ${off > 0 ? '>' : off < 0 ? '<' : '='} ${k}.\nJadi ${PK[rel(Math.sqrt(inside), k)]}.`, null, [[Math.sqrt(inside), k]]);
  }

  /* ======================= SOAL CERITA ======================= */
  const jam = (h, m) => `${String(h).padStart(2, '0')}.${String(m).padStart(2, '0')}`;
  function ceritaBaru(type) {
    if (type === 'hargaawal') {
      const X = R(8, 60) * 10000, d = pick([10, 15, 20, 25, 30, 40]), Y = (X * (100 - d)) / 100;
      return Q('Soal Cerita', `Setelah mendapat diskon ${d}%, Rina membayar ${rp(Y)} untuk sebuah tas. Harga tas sebelum diskon adalah…`,
        numOpts(X, [Y * (1 + d / 100), X + 10000, X - 10000, Y + (Y * d) / 100 + 5000, X + 20000], rp),
        `Harga setelah diskon = ${100 - d}% × harga awal.\nHarga awal = ${rp(Y)} : ${100 - d}% = ${rp(Y)} × 100/${100 - d} = ${rp(X)}.\nJebakan: menambahkan ${d}% dari ${rp(Y)} (${rp(Y * (1 + d / 100))}) itu keliru, karena diskon dihitung dari harga awal.`);
    }
    if (type === 'bunga') {
      let M, r, t, I;
      do { M = R(4, 40) * 500000; r = pick([6, 8, 9, 10, 12, 15]); t = pick([3, 4, 6, 8, 9, 10]); I = (M * r * t) / 1200; } while (!Number.isInteger(I));
      return Q('Soal Cerita', `Pak Budi menabung ${rp(M)} di koperasi dengan bunga tunggal ${r}% per tahun. Jumlah tabungannya setelah ${t} bulan adalah…`,
        numOpts(M + I, [M + (M * r) / 100, I, M + I + 10000, M + I - 10000, M + (M * r * t) / 100], rp),
        `Bunga tunggal = modal × persen per tahun × (bulan : 12).\nBunga = ${rp(M)} × ${r}% × ${t}/12 = ${rp(I)}.\nTabungan akhir = ${rp(M)} + ${rp(I)} = ${rp(M + I)}.`);
    }
    if (type === 'target') {
      let sc, T, need;
      do { sc = Array.from({ length: 4 }, () => R(60, 92)); T = pick([75, 78, 80, 82, 85]); need = 5 * T - sc.reduce((a, b) => a + b, 0); } while (need < 50 || need > 100);
      return Q('Soal Cerita', `Nilai empat ujian pertama Sari adalah ${sc.join(', ')}. Agar rata-rata lima ujiannya minimal ${T}, nilai ujian kelima paling sedikit…`,
        numOpts(need, [T, need + 5, need - 5, need + 1, need - 1]),
        `Total yang dibutuhkan = 5 × ${T} = ${5 * T}.\nTotal empat ujian = ${sc.join(' + ')} = ${sc.reduce((a, b) => a + b, 0)}.\nNilai ujian kelima minimal = ${5 * T} − ${sc.reduce((a, b) => a + b, 0)} = ${need}.`);
    }
    if (type === 'susul') {
      let v1, d, t, v2;
      do { v1 = pick([30, 40, 45, 50, 60]); d = pick([0.5, 1, 1.5, 2]); t = pick([1, 1.5, 2, 2.5, 3]); v2 = v1 + (v1 * d) / t; } while (!Number.isInteger(v2) || v2 > 120);
      const h0 = R(6, 9), start2 = h0 * 60 + d * 60, meet = start2 + t * 60;
      const alt = [meet + 30, meet - 30, meet + 60, start2 + 60 * ((v1 * d) / v2), meet - 60].map((m) => jam(Math.floor(m / 60), Math.round(m % 60)));
      const ans = jam(Math.floor(meet / 60), meet % 60), o = [ans]; for (const a of alt) if (o.length < 5 && !o.includes(a)) o.push(a);
      let k = 15; while (o.length < 5) { const m = meet + k; const x = jam(Math.floor(m / 60), m % 60); if (!o.includes(x)) o.push(x); k += 15; }
      return Q('Soal Cerita', `Andi berangkat dari kantor pukul ${jam(h0, 0)} dengan kecepatan ${v1} km/jam. ${fmt(d)} jam kemudian, Doni menyusul melalui jalan yang sama dengan kecepatan ${v2} km/jam. Doni menyusul Andi pada pukul…`, o,
        `Saat Doni berangkat, Andi sudah menempuh ${v1} × ${fmt(d)} = ${fmt(v1 * d)} km.\nSelisih kecepatan = ${v2} − ${v1} = ${v2 - v1} km/jam.\nWaktu menyusul = ${fmt(v1 * d)} : ${v2 - v1} = ${fmt(t)} jam setelah Doni berangkat.\nDoni berangkat pukul ${jam(Math.floor(start2 / 60), start2 % 60)}, jadi menyusul pukul ${ans}.`, { anim: { k: 'jalan', mode: 'susul', v1, v2, d, t, h0, a: 'Andi', b: 'Doni' } });
    }
    if (type === 'skala') {
      const S = pick([250000, 500000, 1000000, 1500000, 2000000]), cm = pick([2, 3, 4, 5, 6, 7.5, 8, 2.5, 3.5]), km = (cm * S) / 100000;
      return Q('Soal Cerita', `Pada peta berskala 1 : ${fmt(S)}, jarak dua kota ${fmt(cm)} cm. Jarak sebenarnya kedua kota adalah…`,
        numOpts(km, [km * 10, km / 10, (cm * S) / 1000, km + 5, km * 2], (v) => fmt(v) + ' km'),
        `Jarak sebenarnya = ${fmt(cm)} cm × ${fmt(S)} = ${fmt(cm * S)} cm.\n1 km = 100.000 cm, jadi ${fmt(cm * S)} : 100.000 = ${fmt(km)} km.\nTips: hapus lima angka nol untuk mengubah cm ke km.`);
    }
    // berbalik: pekerja ditambah di tengah jalan
    let w, d, k, e, rem;
    do { w = pick([6, 8, 10, 12, 15, 18, 20]); d = R(10, 30); k = R(2, d - 4); e = pick([2, 3, 4, 5, 6, 10]); rem = (w * (d - k)) / (w + e); } while (!Number.isInteger(rem) || rem >= d - k);
    return Q('Soal Cerita', `Sebuah renovasi kantor dapat diselesaikan ${w} pekerja dalam ${d} hari. Setelah bekerja ${k} hari, ditambah ${e} pekerja lagi. Sisa pekerjaan selesai dalam…`,
      numOpts(rem, [d - k, rem + 1, rem - 1, Math.round((d * w) / (w + e)), rem + 2], (v) => fmt(v) + ' hari'),
      `Total pekerjaan = ${w} × ${d} = ${w * d} hari-orang.\nSudah dikerjakan ${w} × ${k} = ${w * k} hari-orang, sisa ${w * (d - k)} hari-orang.\nSisa dikerjakan ${w + e} pekerja: ${w * (d - k)} : ${w + e} = ${rem} hari.\nIngat: makin banyak pekerja, makin sedikit hari (perbandingan berbalik nilai).`);
  }
  function soalCerita() {
    const type = pick(['papasan', 'kerja', 'diskon', 'untung', 'umur', 'rerata', 'bagi', 'ratarata_kec', 'hargaawal', 'bunga', 'target', 'susul', 'skala', 'berbalik']);
    if (['hargaawal', 'bunga', 'target', 'susul', 'skala', 'berbalik'].includes(type)) return ceritaBaru(type);
    if (type === 'papasan') {
      const v1 = pick([40, 45, 50, 60, 70]), v2 = pick([30, 40, 50, 55, 60]), t = pick([1.5, 2, 2.5, 3, 3.5]), h0 = R(6, 8);
      const S = (v1 + v2) * t, end = h0 * 60 + t * 60;
      const ans = jam(Math.floor(end / 60), end % 60);
      const alt = [end + 30, end - 30, end + 60, end - 60, end + 15].map((m) => jam(Math.floor(m / 60), m % 60));
      const o = [ans]; for (const a of alt) if (o.length < 5 && !o.includes(a)) o.push(a);
      return Q('Soal Cerita', `Kota A dan B berjarak ${S} km. Dimas berangkat dari A menuju B dengan kecepatan ${v1} km/jam, dan pada saat yang sama Eko berangkat dari B menuju A dengan kecepatan ${v2} km/jam. Keduanya berangkat pukul ${jam(h0, 0)}. Pukul berapa mereka berpapasan?`, o,
        `Saat berpapasan, jumlah jarak tempuh keduanya = jarak A–B.\nWaktu = jarak : (v₁ + v₂) = ${S} : (${v1} + ${v2}) = ${S} : ${v1 + v2} = ${fmt(t)} jam.\nPukul ${jam(h0, 0)} + ${fmt(t)} jam = pukul ${ans}.`, { anim: { k: 'jalan', mode: 'papasan', S, v1, v2, t, h0, a: 'Dimas', b: 'Eko' } });
    }
    if (type === 'kerja') {
      const [a, b] = pick([[6, 3], [12, 6], [10, 15], [20, 30], [12, 4], [18, 9], [24, 12], [15, 10], [30, 20], [36, 12], [28, 21], [40, 10]]);
      const t = (a * b) / (a + b), who = pick(['Pak Arif', 'Bu Sinta', 'Tim A']), who2 = pick(['Pak Bayu', 'Bu Dewi', 'Tim B']);
      return Q('Soal Cerita', `${who} dapat menyelesaikan pendataan arsip dalam ${a} hari, sedangkan ${who2} dalam ${b} hari. Jika bekerja bersama, pendataan selesai dalam…`,
        numOpts(t, [(a + b) / 2, t + 1, t - 1, t + 2, Math.abs(a - b)], (v) => fmt(v) + ' hari'),
        `Dalam 1 hari: ${who} menyelesaikan 1/${a} bagian, ${who2} 1/${b} bagian.\nBersama: 1/${a} + 1/${b} = ${a + b}/${a * b} bagian per hari.\nWaktu = ${a * b}/${a + b} = ${fmt(t)} hari.\nRumus cepat: (a × b) : (a + b).`);
    }
    if (type === 'diskon') {
      const X = R(10, 90) * 10000, d1 = pick([10, 20, 25, 30, 40]), d2 = pick([10, 20]);
      const ans = X * (1 - d1 / 100) * (1 - d2 / 100), naive = X * (1 - (d1 + d2) / 100);
      return Q('Soal Cerita', `Sebuah printer kantor berharga ${rp(X)}. Toko memberi diskon ${d1}%, lalu diskon tambahan ${d2}% dari harga setelah diskon pertama. Harga yang harus dibayar adalah…`,
        numOpts(ans, [naive, ans + 5000, ans - 5000, X * (1 - d1 / 100), ans + 10000], rp),
        `Setelah diskon ${d1}%: ${rp(X)} × ${100 - d1}% = ${rp(X * (1 - d1 / 100))}.\nSetelah diskon ${d2}%: ${rp(X * (1 - d1 / 100))} × ${100 - d2}% = ${rp(ans)}.\nJebakan: diskon bertingkat tidak sama dengan diskon ${d1 + d2}% (${rp(naive)}).`);
    }
    if (type === 'untung') {
      const B = R(5, 60) * 10000, u = pick([10, 12, 15, 20, 25, 30, 40]), J = (B * (100 + u)) / 100;
      return Q('Soal Cerita', `Koperasi membeli sebuah barang seharga ${rp(B)} lalu menjualnya seharga ${rp(J)}. Persentase keuntungannya adalah…`,
        numOpts(u, [u + 5, u - 5, Math.round(((J - B) / J) * 1000) / 10, u + 2, u * 2], (v) => fmt(v) + '%'),
        `Untung = ${rp(J)} − ${rp(B)} = ${rp(J - B)}.\nPersentase untung dihitung dari harga beli: ${rp(J - B)} : ${rp(B)} × 100% = ${u}%.`);
    }
    if (type === 'umur') {
      const m = R(2, 5), n = R(m + 1, 8), k = R(3, 7), t = pick([3, 4, 5, 6]);
      const A = m * k, B = n * k, S = A + B;
      return Q('Soal Cerita', `Perbandingan umur Rani dan ibunya saat ini ${m} : ${n}. Jumlah umur mereka ${S} tahun. Umur Rani ${t} tahun lagi adalah…`,
        numOpts(A + t, [A, B + t, A + t + 1, A + t - 1, A + 2 * t], (v) => fmt(v) + ' tahun'),
        `Umur Rani = ${m}/(${m} + ${n}) × ${S} = ${m}/${m + n} × ${S} = ${A} tahun.\n${t} tahun lagi: ${A} + ${t} = ${A + t} tahun.`);
    }
    if (type === 'rerata') {
      let n, r1, dlt, r2, nw;
      do { n = R(8, 18); r1 = R(60, 76); dlt = pick([1, 2]); r2 = r1 + dlt; nw = (n + 1) * r2 - n * r1; } while (nw > 98);
      return Q('Soal Cerita', `Rata-rata nilai ${n} peserta pelatihan adalah ${r1}. Setelah nilai satu peserta susulan dimasukkan, rata-ratanya menjadi ${r2}. Nilai peserta susulan itu adalah…`,
        numOpts(nw, [r2, nw + 1, nw - 1, nw + n, r1 + dlt * n]),
        `Jumlah nilai awal = ${n} × ${r1} = ${n * r1}.\nJumlah nilai baru = ${n + 1} × ${r2} = ${(n + 1) * r2}.\nNilai peserta susulan = ${(n + 1) * r2} − ${n * r1} = ${nw}.`);
    }
    if (type === 'bagi') {
      const a = R(1, 4), b = R(2, 5), c = R(3, 6), k = R(2, 9) * 25000, T = (a + b + c) * k;
      return Q('Soal Cerita', `Dana kegiatan sebesar ${rp(T)} dibagi kepada seksi acara, konsumsi, dan perlengkapan dengan perbandingan ${a} : ${b} : ${c}. Dana untuk seksi konsumsi adalah…`,
        numOpts(b * k, [a * k, c * k, T / 3, b * k + 25000, (a + b) * k], rp),
        `Jumlah perbandingan = ${a} + ${b} + ${c} = ${a + b + c}.\nDana konsumsi = ${b}/${a + b + c} × ${rp(T)} = ${rp(b * k)}.`);
    }
    // ratarata_kec
    const [v1, v2] = pick([[40, 60], [30, 60], [60, 90], [20, 30], [45, 90], [50, 75], [60, 40]]);
    const avg = (2 * v1 * v2) / (v1 + v2);
    return Q('Soal Cerita', `Seorang petugas berangkat dari kantor ke lokasi survei dengan kecepatan rata-rata ${v1} km/jam dan pulang melalui jalan yang sama dengan kecepatan rata-rata ${v2} km/jam. Kecepatan rata-rata perjalanan pulang-pergi adalah…`,
      numOpts(avg, [(v1 + v2) / 2, avg + 2, avg - 2, avg + 5, Math.abs(v2 - v1)], (v) => fmt(v) + ' km/jam'),
      `Kecepatan rata-rata = total jarak : total waktu, bukan rata-rata kedua kecepatan.\nUntuk jarak pergi = jarak pulang: v = 2 × v₁ × v₂ : (v₁ + v₂) = 2 × ${v1} × ${v2} : ${v1 + v2} = ${fmt(avg)} km/jam.\nJebakan: (${v1} + ${v2}) : 2 = ${fmt((v1 + v2) / 2)} km/jam itu keliru.`);
  }

  /* ======================= FIGURAL (SVG) ======================= */
  // spec = { sh: bentuk, rot: derajat (searah jarum jam), f: 0 kosong | 1 arsir | 2 hitam, n: jumlah,
  //          m: 1 = bentuk dicerminkan kiri-kanan (lalu diputar), p: posisi titik untuk 'dotsq' }
  const ORIENT = ['arrow', 'tri', 'flag', 'sqh', 'cirh', 'pennant'];
  const CHIRAL = ['flag', 'pennant']; // hasil cerminnya tidak bisa didapat hanya dengan memutar
  const SYM = { arrow: 360, flag: 360, pennant: 360, sqh: 360, cirh: 360, tri: 120, circle: 1, square: 90, diamond: 90, star: 72, hex: 60 };
  const NAMA = { arrow: 'panah', tri: 'segitiga', flag: 'bentuk L', pennant: 'bendera', sqh: 'persegi setengah hitam', cirh: 'lingkaran setengah hitam', circle: 'lingkaran', square: 'persegi', diamond: 'belah ketupat', star: 'bintang', hex: 'segi enam', dotsq: 'persegi bertitik' };
  const FILL = ['kosong', 'arsir', 'hitam'];
  const HALF = ['sqh', 'cirh'];
  const POS = [[20, 20], [50, 20], [80, 20], [80, 50], [80, 80], [50, 80], [20, 80], [20, 50]];
  const POSN = ['pojok kiri atas', 'tengah sisi atas', 'pojok kanan atas', 'tengah sisi kanan', 'pojok kanan bawah', 'tengah sisi bawah', 'pojok kiri bawah', 'tengah sisi kiri'];
  const mod8 = (x) => ((x % 8) + 8) % 8;
  const norm = (s) => {
    if (s.sh === 'dotsq') return { sh: 'dotsq', rot: 0, f: 0, n: 1, m: 0, p: s.p.map(mod8) };
    let rot = s.rot || 0, m = s.m ? 1 : 0;
    // bentuk simetris kiri-kanan: cermin tidak mengubah apa pun (setengah hitam: sama dengan putar 180°)
    if (m && !CHIRAL.includes(s.sh)) { m = 0; if (HALF.includes(s.sh)) rot += 180; }
    const sym = SYM[s.sh] || 360; let r = ((rot % 360) + 360) % 360; r = sym === 1 ? 0 : r % sym;
    // bentuk setengah hitam tidak boleh diisi penuh (arahnya jadi tak terlihat) → arsir
    const f = HALF.includes(s.sh) && s.f === 2 ? 1 : s.f;
    return { sh: s.sh, rot: r, f, n: s.n || 1, m };
  };
  const key = (s) => { const k = norm(s); return k.sh === 'dotsq' ? `dotsq|${k.p.join(',')}` : `${k.sh}|${k.rot}|${k.f}|${k.n}|${k.m}`; };
  const starPts = (() => { const p = []; for (let i = 0; i < 10; i++) { const r = i % 2 ? 17 : 40, a = -Math.PI / 2 + (i * Math.PI) / 5; p.push(`${(50 + r * Math.cos(a)).toFixed(1)},${(52 + r * Math.sin(a)).toFixed(1)}`); } return p.join(' '); })();
  const STROKE = 'stroke="currentColor" stroke-width="2.4" vector-effect="non-scaling-stroke" stroke-linejoin="round"';
  function shapeEl(sh, f, small) {
    const fill = f === 2 ? 'currentColor' : f === 1 ? (small ? 'url(#hatch-s)' : 'url(#hatch)') : 'var(--fig-bg, #fff)';
    const a = `style="fill:${fill}" ${STROKE}`;
    switch (sh) {
      case 'arrow': return `<polygon points="50,10 82,44 62,44 62,90 38,90 38,44 18,44" ${a}/>`;
      case 'tri': return `<polygon points="50,12 88,84 12,84" ${a}/>`;
      case 'flag': return `<polygon points="28,10 44,10 44,74 72,74 72,90 28,90" ${a}/>`;
      case 'pennant': return `<rect x="22" y="10" width="8" height="80" rx="1" ${a}/><polygon points="30,12 84,31 30,50" ${a}/>`;
      case 'sqh': return `<rect x="16" y="16" width="68" height="68" ${a}/><rect x="16" y="16" width="34" height="68" fill="currentColor"/>`;
      case 'cirh': return `<circle cx="50" cy="50" r="36" ${a}/><path d="M50,14 A36,36 0 0,0 50,86 Z" fill="currentColor"/>`;
      case 'circle': return `<circle cx="50" cy="50" r="36" ${a}/>`;
      case 'square': return `<rect x="16" y="16" width="68" height="68" ${a}/>`;
      case 'diamond': return `<polygon points="50,10 90,50 50,90 10,50" ${a}/>`;
      case 'star': return `<polygon points="${starPts}" ${a}/>`;
      case 'hex': return `<polygon points="50,10 85,30 85,70 50,90 15,70 15,30" ${a}/>`;
    }
    return '';
  }
  const LAYOUT = { 1: [[50, 50]], 2: [[28, 50], [72, 50]], 3: [[28, 30], [72, 30], [50, 72]], 4: [[28, 28], [72, 28], [28, 72], [72, 72]], 5: [[26, 26], [74, 26], [50, 50], [26, 74], [74, 74]] };
  function svg(spec, label) {
    if (!spec) return `<svg class="fig-svg" viewBox="0 0 100 100" role="img" aria-label="tanda tanya"><text x="50" y="66" text-anchor="middle" font-size="46" font-weight="700" fill="currentColor">?</text></svg>`;
    spec = norm(spec);
    if (spec.sh === 'dotsq') {
      const dots = spec.p.map((q, i) => `<circle cx="${POS[q][0]}" cy="${POS[q][1]}" r="8" style="fill:${i === 0 ? 'currentColor' : 'var(--fig-bg, #fff)'}" ${STROKE}/>`).join('');
      const al = `persegi, titik hitam di ${POSN[spec.p[0]]}${spec.p.length > 1 ? `, titik putih di ${POSN[spec.p[1]]}` : ''}`;
      return `<svg class="fig-svg" viewBox="0 0 100 100" role="img" aria-label="${al}"><rect x="20" y="20" width="60" height="60" fill="none" ${STROKE}/>${dots}</svg>`;
    }
    const n = spec.n || 1, sc = n === 1 ? 1 : 0.42;
    const mir = spec.m ? ' translate(100 0) scale(-1 1)' : '';
    const body = LAYOUT[n].map(([cx, cy]) => `<g transform="translate(${cx - 50 * sc} ${cy - 50 * sc}) scale(${sc}) rotate(${spec.rot || 0} 50 50)${mir}">${shapeEl(spec.sh, spec.f, n > 1)}</g>`).join('');
    const al = label || `${n > 1 ? n + ' ' : ''}${NAMA[spec.sh]}${spec.m ? ' (dicerminkan)' : ''}, ${FILL[spec.f]}, putaran ${spec.rot}°`;
    return `<svg class="fig-svg" viewBox="0 0 100 100" role="img" aria-label="${al}">${body}</svg>`;
  }
  function uniqueOpts(ans, cands) {
    const out = [ans], keys = new Set([key(ans)]);
    const bad = (c) => c.sh === 'dotsq' && new Set(c.p.map(mod8)).size < c.p.length; // dua titik menumpuk
    for (const c of cands) { if (out.length >= 5) break; const k = key(c); if (!bad(c) && !keys.has(k)) { keys.add(k); out.push(c); } }
    let guard = 0;
    while (out.length < 5 && guard++ < 80) {
      const c = ans.sh === 'dotsq'
        ? { sh: 'dotsq', p: ans.p.map((x, i) => (i === 0 || Math.random() < 0.5 ? x + R(1, 7) : x)) }
        : { ...ans, rot: (ans.rot || 0) + pick([45, 90, 135, 180, 225, 270]), f: Math.random() < 0.5 ? ans.f : (ans.f + 1) % 3, m: CHIRAL.includes(ans.sh) && Math.random() < 0.4 ? 1 - (ans.m || 0) : ans.m };
      const k = key(c); if (!bad(c) && !keys.has(k)) { keys.add(k); out.push(c); }
    }
    return out.map((sp) => ({ fig: norm(sp) }));
  }
  const arah = (d) => (d > 0 ? `${d}° searah jarum jam` : `${-d}° berlawanan arah jarum jam`);
  const SERIAL_Q = `Gambar manakah yang tepat untuk melanjutkan pola berikut?`;

  function figSerial() {
    const type = pick(['rot', 'rot', 'rotfill', 'shapecycle', 'count', 'dots', 'dots']);
    let items = [], ans, p;
    if (type === 'rot' || type === 'rotfill') {
      const sh = type === 'rotfill' ? pick(['arrow', 'tri', 'flag', 'pennant']) : pick(ORIENT), steps = ['arrow', 'flag', 'pennant'].includes(sh) ? [45, 90, -45, -90, 135] : [90, -90];
      const s = pick(steps), r0 = pick([0, 45, 90, 180]), f0 = HALF.includes(sh) ? 0 : pick([0, 2]), f1 = type === 'rotfill' ? 2 - f0 : f0;
      const m0 = CHIRAL.includes(sh) && Math.random() < 0.4 ? 1 : 0;
      for (let i = 0; i < 4; i++) items.push({ sh, rot: r0 + i * s, f: i % 2 ? f1 : f0, n: 1, m: m0 });
      ans = { sh, rot: r0 + 4 * s, f: f0, n: 1, m: m0 };
      const c = [{ ...ans, rot: r0 + 3 * s }, { ...ans, rot: r0 + 5 * s }, { ...ans, rot: r0 - 4 * s }, { ...ans, rot: r0 + 4 * s + 180 }, { ...ans, f: f1 === f0 ? (f0 ? 0 : 2) : f1 }, { ...ans, rot: r0 + 3 * s, f: f1 }];
      if (CHIRAL.includes(sh)) c.unshift({ ...ans, m: 1 - m0 }, { ...ans, m: 1 - m0, rot: -(r0 + 4 * s) });
      p = `Setiap langkah, ${NAMA[sh]} diputar ${arah(s)}.` + (type === 'rotfill' ? `\nIsinya bergantian ${FILL[f0]}–${FILL[f1]}; gambar kelima kembali ${FILL[f0]}.` : `\nIsinya tetap ${FILL[f0]}.`) + `\nJadi gambar berikutnya diputar ${arah(s)} dari gambar keempat.` + (CHIRAL.includes(sh) ? `\nAwas jebakan: bentuk yang dicerminkan (terbalik kiri-kanan) tidak sama dengan bentuk yang diputar.` : '');
      return Q('Figural Serial', SERIAL_Q, uniqueOpts(ans, c), p, { fig: { type: 'seq', items: items.concat([null]) }, anim: { k: 'fig', frames: items.concat([ans]) } });
    }
    if (type === 'dots') {
      const two = Math.random() < 0.6;
      let b0, k, w0, j, ok;
      do {
        b0 = R(0, 7); k = pick([1, 2, 3]); w0 = R(0, 7); j = pick([1, 2, 3]); ok = true;
        if (two) for (let i = 0; i <= 5; i++) if (mod8(b0 + i * k) === mod8(w0 - i * j)) ok = false;
      } while (!ok);
      const at = (i) => (two ? [b0 + i * k, w0 - i * j] : [b0 + i * k]);
      for (let i = 0; i < 4; i++) items.push({ sh: 'dotsq', p: at(i) });
      ans = { sh: 'dotsq', p: at(4) };
      const c = two
        ? [{ sh: 'dotsq', p: [b0 + 4 * k, w0 - 3 * j] }, { sh: 'dotsq', p: [b0 + 3 * k, w0 - 4 * j] }, { sh: 'dotsq', p: [w0 - 4 * j, b0 + 4 * k] }, { sh: 'dotsq', p: [b0 + 5 * k, w0 - 4 * j] }, { sh: 'dotsq', p: [b0 - 4 * k, w0 + 4 * j] }]
        : [{ sh: 'dotsq', p: [b0 + 3 * k] }, { sh: 'dotsq', p: [b0 + 5 * k] }, { sh: 'dotsq', p: [b0 - 4 * k] }, { sh: 'dotsq', p: [b0 + 4 * k + 1] }, { sh: 'dotsq', p: [b0 + 4 * k - 1] }];
      const lang = (x) => `${x} langkah`;
      p = `Bayangkan 8 posisi di keliling persegi: 4 pojok dan 4 titik tengah sisi. Satu langkah = pindah ke posisi berikutnya.\n• Titik hitam bergerak ${lang(k)} searah jarum jam setiap gambar.` + (two ? `\n• Titik putih bergerak ${lang(j)} berlawanan arah jarum jam setiap gambar.` : '') + `\nGambar kelima: titik hitam di ${POSN[mod8(b0 + 4 * k)]}` + (two ? `, titik putih di ${POSN[mod8(w0 - 4 * j)]}.` : '.') + `\nTips: lacak satu titik dulu sampai selesai, baru titik berikutnya.`;
      return Q('Figural Serial', SERIAL_Q, uniqueOpts(ans, c), p, { fig: { type: 'seq', items: items.concat([null]) }, anim: { k: 'fig', frames: items.concat([ans]) } });
    }
    if (type === 'shapecycle') {
      const shs = []; while (shs.length < 3) { const x = pick(['circle', 'square', 'tri', 'star', 'hex', 'diamond']); if (!shs.includes(x)) shs.push(x); }
      const fl = pick([[0, 2], [2, 1], [1, 0]]);
      for (let i = 0; i < 5; i++) items.push({ sh: shs[i % 3], rot: 0, f: fl[i % 2], n: 1 });
      ans = { sh: shs[5 % 3], rot: 0, f: fl[5 % 2], n: 1 };
      const c = [{ ...ans, f: fl[0] }, { ...ans, sh: shs[0] }, { ...ans, sh: shs[1], f: fl[1] }, { ...ans, sh: shs[0], f: fl[0] }, { ...ans, f: 3 - fl[0] - fl[1] }];
      p = `Ada dua pola sekaligus:\n• Bentuk berulang tiap 3 gambar: ${shs.map((x) => NAMA[x]).join(' → ')}.\n• Isi bergantian tiap 2 gambar: ${FILL[fl[0]]} → ${FILL[fl[1]]}.\nGambar keenam: bentuk ke-3 (${NAMA[shs[2]]}) dengan isi ${FILL[fl[1]]}.`;
      return Q('Figural Serial', SERIAL_Q, uniqueOpts(ans, c), p, { fig: { type: 'seq', items: items.concat([null]) }, anim: { k: 'fig', frames: items.concat([ans]) } });
    }
    // count
    const sh = pick(['circle', 'square', 'star', 'tri', 'diamond']), f0 = pick([0, 2]), f1 = 2 - f0;
    for (let i = 0; i < 4; i++) items.push({ sh, rot: 0, f: i % 2 ? f1 : f0, n: i + 1 });
    ans = { sh, rot: 0, f: f0, n: 5 };
    const c = [{ ...ans, f: f1 }, { ...ans, n: 4 }, { ...ans, n: 4, f: f0 }, { ...ans, n: 3 }, { ...ans, sh: sh === 'circle' ? 'square' : 'circle' }];
    p = `Jumlah ${NAMA[sh]} bertambah satu setiap langkah (1, 2, 3, 4 → 5), dan isinya bergantian ${FILL[f0]}–${FILL[f1]}.\nGambar kelima: 5 ${NAMA[sh]} dengan isi ${FILL[f0]}.`;
    return Q('Figural Serial', SERIAL_Q, uniqueOpts(ans, c), p, { fig: { type: 'seq', items: items.concat([null]) }, anim: { k: 'fig', frames: items.concat([ans]) } });
  }

  // Transformasi pada bidang gambar. Cermin: rot' = -rot (kiri-kanan) atau 180 - rot (atas-bawah), m dibalik.
  const TRANS = [
    { k: 'rot90', d: 'diputar 90° searah jarum jam', f: (x) => ({ ...x, rot: x.rot + 90 }), g: 'rot' },
    { k: 'rotm90', d: 'diputar 90° berlawanan arah jarum jam', f: (x) => ({ ...x, rot: x.rot - 90 }), g: 'rot' },
    { k: 'rot180', d: 'diputar 180°', f: (x) => ({ ...x, rot: x.rot + 180 }), g: 'rot' },
    { k: 'mirV', d: 'dicerminkan terhadap garis tegak (kiri jadi kanan)', f: (x) => ({ ...x, rot: -x.rot, m: 1 - (x.m || 0) }), g: 'mir' },
    { k: 'mirH', d: 'dicerminkan terhadap garis mendatar (atas jadi bawah)', f: (x) => ({ ...x, rot: 180 - x.rot, m: 1 - (x.m || 0) }), g: 'mir' },
    { k: 'fill', d: 'isinya berubah dari kosong menjadi hitam (atau sebaliknya)', f: (x) => ({ ...x, f: x.f === 2 ? 0 : 2 }), g: 'extra' },
    { k: 'plus', d: 'jumlah bentuknya bertambah satu', f: (x) => ({ ...x, n: Math.min(5, (x.n || 1) + 1) }), g: 'extra' },
  ];
  function figAnalogi() {
    const t1 = pick(TRANS.filter((t) => t.g === 'rot' || t.g === 'mir')), useTwo = Math.random() < 0.5;
    const t2 = useTwo ? pick(TRANS.filter((t) => t.g === 'extra')) : null;
    let pool = t1.g === 'mir' ? CHIRAL : t2 && t2.k === 'fill' ? ['arrow', 'tri', 'flag', 'pennant'] : ORIENT;
    const shA = pick(pool), shC = pick(pool.filter((x) => x !== shA));
    const fA = HALF.includes(shA) ? 0 : t2 && t2.k === 'fill' ? pick([0, 2]) : pick([0, 2]);
    const A = { sh: shA, rot: pick([0, 90, 180]), f: fA, n: 1, m: 0 };
    const C = { sh: shC, rot: pick([0, 90, 270]), f: HALF.includes(shC) ? 0 : pick([0, 2]), n: 1, m: 0 };
    const T = (x) => (t2 ? t2.f(t1.f(x)) : t1.f(x));
    const B = T(A), ans = T(C);
    const others = TRANS.filter((t) => t !== t1 && t !== t2 && t.g !== 'extra');
    const c = others.map((t) => (t2 ? t2.f(t.f(C)) : t.f(C)));
    c.push(t1.f(C), C, { ...ans, rot: ans.rot + 180 }, { ...ans, f: 1 });
    if (t2) c.push(t2.f(C));
    const p = `Dari gambar pertama ke gambar kedua: ${t1.d}${t2 ? `, lalu ${t2.d}` : ''}.\nTerapkan perubahan yang sama pada gambar ketiga untuk mendapatkan jawabannya.` + (t1.g === 'mir' ? `\nAwas jebakan: hasil cermin berbeda dengan hasil putar. Bayangkan gambarnya dibalik seperti di depan cermin.` : `\nTips: cek satu atribut per langkah—arah, isi, lalu jumlah.`);
    return Q('Figural Analogi', `Gambar pertama berhubungan dengan gambar kedua. Gambar ketiga berhubungan dengan gambar mana dengan cara yang sama?`, uniqueOpts(ans, c), p, { fig: { type: 'ana', items: [A, B, C, null] }, anim: { k: 'ana', frames: [A, B, C, ans], d: t1.d + (t2 ? ', lalu ' + t2.d : '') } });
  }

  function figMatriks2() {
    const rowT = pick(TRANS.filter((t) => t.g === 'rot' || t.g === 'mir')), colT = pick(TRANS.filter((t) => t.g === 'extra'));
    const pool = rowT.g === 'mir' ? CHIRAL : colT.k === 'fill' ? ['arrow', 'tri', 'flag', 'pennant'] : ORIENT;
    const sh = pick(pool), A = { sh, rot: pick([0, 90, 180, 270]), f: HALF.includes(sh) ? 0 : pick([0, 2]), n: 1, m: 0 };
    const B = rowT.f(A), C = colT.f(A), D = colT.f(rowT.f(A));
    const others = TRANS.filter((t) => t !== rowT && t.g !== 'extra');
    const c = [B, C, A, ...others.map((t) => colT.f(t.f(A))), { ...D, rot: D.rot + 180 }];
    const p = `Baca kotak dari dua arah:\n• Ke kanan (baris): gambar ${rowT.d}.\n• Ke bawah (kolom): ${colT.d.replace('jumlah bentuknya', 'jumlah bentuk')}.\nKotak kanan bawah menerima kedua perubahan sekaligus: terapkan aturan baris pada gambar di bawahnya, atau aturan kolom pada gambar di sampingnya—hasilnya sama.\nJebakan: pilihan yang hanya menerapkan salah satu aturan.`;
    return Q('Penalaran Matriks', `Gambar manakah yang tepat untuk mengisi kotak bertanda tanya?`, uniqueOpts(D, c), p, { fig: { type: 'mat2', items: [A, B, C, null] }, anim: { k: 'mat2', frames: [A, B, C, D], row: rowT.d, col: colT.d } });
  }
  function figMatriks() {
    if (Math.random() < 0.3) return figMatriks2();
    const type = pick(['rowshape_colcount', 'latin_rowfill', 'rowfill_colshape', 'sum', 'sum']);
    const shs = []; while (shs.length < 3) { const x = pick(['circle', 'square', 'tri', 'star', 'hex', 'diamond']); if (!shs.includes(x)) shs.push(x); }
    const cell = [], fl = pick([[0, 1, 2], [2, 0, 1], [1, 2, 0]]);
    let p;
    const SUMS = shuffle([[1, 1, 2], [1, 2, 3], [2, 1, 3], [1, 3, 4], [2, 2, 4], [3, 1, 4], [2, 3, 5], [1, 4, 5], [3, 2, 5]]).slice(0, 3);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
      if (type === 'rowshape_colcount') cell.push({ sh: shs[r], rot: 0, f: fl[0], n: c + 1 });
      else if (type === 'latin_rowfill') cell.push({ sh: shs[(r + c) % 3], rot: 0, f: fl[r], n: 1 });
      else if (type === 'sum') cell.push({ sh: shs[r], rot: 0, f: fl[0], n: SUMS[r][c] });
      else cell.push({ sh: shs[c], rot: 0, f: fl[r], n: r + 1 });
    }
    const ans = cell[8];
    if (type === 'rowshape_colcount') p = `Setiap baris memakai satu bentuk (${shs.map((x) => NAMA[x]).join(', ')}), dan jumlah bentuk bertambah per kolom (1, 2, 3).\nSel kanan bawah: 3 ${NAMA[shs[2]]} dengan isi ${FILL[fl[0]]}.`;
    else if (type === 'latin_rowfill') p = `Setiap bentuk muncul tepat sekali di tiap baris dan tiap kolom, dan isi ditentukan oleh baris (baris 3: ${FILL[fl[2]]}).\nBaris ketiga sudah memuat ${NAMA[cell[6].sh]} dan ${NAMA[cell[7].sh]}, jadi yang kurang adalah ${NAMA[ans.sh]} dengan isi ${FILL[fl[2]]}.`;
    else if (type === 'sum') p = `Di setiap baris, jumlah bentuk pada kolom ketiga = jumlah kolom pertama + kolom kedua (${SUMS[0].slice(0, 2).join(' + ')} = ${SUMS[0][2]}; ${SUMS[1].slice(0, 2).join(' + ')} = ${SUMS[1][2]}).\nBaris ketiga: ${SUMS[2][0]} + ${SUMS[2][1]} = ${SUMS[2][2]} ${NAMA[shs[2]]}, isi ${FILL[fl[0]]}.`;
    else p = `Bentuk ditentukan oleh kolom (kolom 3: ${NAMA[shs[2]]}). Isi dan jumlah ditentukan oleh baris (baris 3: ${FILL[fl[2]]}, 3 buah).\nJadi sel kanan bawah: 3 ${NAMA[shs[2]]} dengan isi ${FILL[fl[2]]}.`;
    const c = [{ ...ans, n: ans.n === 1 ? 2 : ans.n - 1 }, { ...ans, n: Math.min(5, ans.n + 1) }, { ...ans, sh: cell[7].sh }, { ...ans, f: (ans.f + 1) % 3 }, { ...ans, sh: cell[6].sh, f: (ans.f + 2) % 3 }, { ...ans, n: (ans.n % 3) + 1, f: (ans.f + 1) % 3 }];
    return Q('Penalaran Matriks', `Gambar manakah yang tepat untuk mengisi kotak bertanda tanya?`, uniqueOpts(ans, c), p, { fig: { type: 'mat', items: cell.slice(0, 8).concat([null]) }, anim: { k: 'mat', cells: cell, rule: type } });
  }

  const MAKERS = { 'Deret Angka': deret, 'Berhitung': berhitung, 'Perbandingan Kuantitatif': perbandingan, 'Soal Cerita': soalCerita, 'Figural Serial': figSerial, 'Figural Analogi': figAnalogi, 'Penalaran Matriks': figMatriks };
  window.GEN = {
    subs: Object.keys(MAKERS),
    make: (sub) => MAKERS[sub](),
    svg,
    // dipakai generator-verbal.js untuk mendaftarkan tipe soal tambahan
    add(sub, fn) { MAKERS[sub] = fn; this.subs = Object.keys(MAKERS); },
    util: { R, pick, shuffle, fmt, Q },
    key, norm,
  };
})();
