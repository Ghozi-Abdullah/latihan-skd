/* Generator soal TIU numerik & figural.
 * Setiap pemanggilan GEN.make(sub) menghasilkan soal baru lengkap dengan pembahasan.
 * Numerik : Berhitung, Deret Angka, Perbandingan Kuantitatif, Soal Cerita
 * Figural : Figural Serial, Figural Analogi, Penalaran Matriks (digambar sebagai SVG)
 */
(function () {
  'use strict';
  const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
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
  function deret() {
    const type = pick(['arit', 'geo', 'tingkat', 'seling', 'kalitambah', 'kuadrat', 'fibo']);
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
    const type = pick(['persen', 'desimal', 'akar', 'campur', 'pecahan', 'persenDari']);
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
  const PK = [`P > Q`, `P < Q`, `P = Q`, `Hubungan P dan Q tidak dapat ditentukan`];
  const rel = (P, Qv) => (Math.abs(P - Qv) < 1e-9 ? 2 : P > Qv ? 0 : 1);
  function pkQ(q, idx, p) { return Q('Perbandingan Kuantitatif', q, PK.slice(), p, { a: idx, fixed: true }); }
  function perbandingan() {
    const type = pick(['persen', 'persamaan', 'rerata', 'kuadrat', 'pecahan', 'akar']);
    if (type === 'persen') {
      const a = pick([12, 15, 18, 20, 24, 25, 30, 35, 40, 45]), b = pick([40, 60, 80, 120, 150, 160, 200, 240]);
      const sym = Math.random() < 0.5; const a2 = sym ? a : a + pick([-5, 5, 10]);
      const P = (a * b) / 100, Qv = (b * a2) / 100;
      return pkQ(`P = ${a}% dari ${b}\nQ = ${b}% dari ${a2}\nHubungan yang tepat antara P dan Q adalah…`, rel(P, Qv),
        `P = ${a}/100 × ${b} = ${fmt(P)}\nQ = ${b}/100 × ${a2} = ${fmt(Qv)}\nJadi ${PK[rel(P, Qv)]}.${sym ? '\nTrik: a% dari b selalu sama dengan b% dari a.' : ''}`);
    }
    if (type === 'persamaan') {
      const x = R(2, 15), y = pick([x, x, R(2, 15)]), a = R(2, 6), b = R(1, 12), c = R(2, 6), e = R(1, 12);
      return pkQ(`${a}x − ${b} = ${a * x - b}\n${c}y + ${e} = ${c * y + e}\nP = x, Q = y\nHubungan yang tepat antara P dan Q adalah…`, rel(x, y),
        `${a}x = ${a * x - b} + ${b} = ${a * x} → x = ${x}\n${c}y = ${c * y + e} − ${e} = ${c * y} → y = ${y}\nJadi ${PK[rel(x, y)]}.`);
    }
    if (type === 'rerata') {
      let d; do { d = Array.from({ length: 5 }, () => R(2, 20)); } while (d.reduce((s, v) => s + v, 0) % 5 !== 0);
      const mean = d.reduce((s, v) => s + v, 0) / 5, srt = d.slice().sort((x, y) => x - y), med = srt[2];
      return pkQ(`Data: ${d.join(', ')}\nP = rata-rata data\nQ = median data\nHubungan yang tepat antara P dan Q adalah…`, rel(mean, med),
        `Rata-rata = (${d.join(' + ')}) : 5 = ${d.reduce((s, v) => s + v, 0)} : 5 = ${fmt(mean)}.\nData terurut: ${srt.join(', ')} → median = ${med}.\nJadi ${PK[rel(mean, med)]}.`);
    }
    if (type === 'kuadrat') {
      const n = R(3, 9), m = R(1, n - 1), positive = Math.random() < 0.45;
      if (positive) {
        return pkQ(`x² = ${n * n} dan x > 0\nP = x\nQ = ${m}\nHubungan yang tepat antara P dan Q adalah…`, 0,
          `x² = ${n * n} → x = ${n} atau x = −${n}. Karena x > 0, maka x = ${n}.\nP = ${n} dan Q = ${m}, jadi P > Q.`);
      }
      return pkQ(`x² = ${n * n}\nP = x\nQ = ${m}\nHubungan yang tepat antara P dan Q adalah…`, 3,
        `x² = ${n * n} → x = ${n} atau x = −${n}.\nJika x = ${n}, P > Q; jika x = −${n}, P < Q.\nKarena tidak ada keterangan tanda x, hubungan P dan Q tidak dapat ditentukan.`);
    }
    if (type === 'pecahan') {
      const [n, d] = pick([[5, 8], [3, 4], [2, 3], [7, 8], [3, 5], [4, 5], [5, 6], [1, 3], [3, 8], [7, 12]]);
      const v = n / d; const qv = pick([Math.round(v * 100 + pick([-3, -2, 2, 3])) / 100, Math.round(v * 1000) / 1000 === v ? v : Math.round(v * 100) / 100]);
      return pkQ(`P = ${n}/${d}\nQ = ${fmt(qv)}\nHubungan yang tepat antara P dan Q adalah…`, rel(v, qv),
        `${n}/${d} = ${fmt(Math.round(v * 10000) / 10000)}${Number.isInteger(v * 1000) ? '' : '…'}\nBandingkan dengan Q = ${fmt(qv)}, jadi ${PK[rel(v, qv)]}.`);
    }
    // akar
    const k = R(4, 12), off = pick([-3, -1, 0, 1, 3]), inside = k * k + off;
    return pkQ(`P = √${inside}\nQ = ${k}\nHubungan yang tepat antara P dan Q adalah…`, rel(Math.sqrt(inside), k),
      `${k}² = ${k * k}. Karena ${inside} ${off > 0 ? '>' : off < 0 ? '<' : '='} ${k * k}, maka √${inside} ${off > 0 ? '>' : off < 0 ? '<' : '='} ${k}.\nJadi ${PK[rel(Math.sqrt(inside), k)]}.`);
  }

  /* ======================= SOAL CERITA ======================= */
  const jam = (h, m) => `${String(h).padStart(2, '0')}.${String(m).padStart(2, '0')}`;
  function soalCerita() {
    const type = pick(['papasan', 'kerja', 'diskon', 'untung', 'umur', 'rerata', 'bagi', 'ratarata_kec']);
    if (type === 'papasan') {
      const v1 = pick([40, 45, 50, 60, 70]), v2 = pick([30, 40, 50, 55, 60]), t = pick([1.5, 2, 2.5, 3, 3.5]), h0 = R(6, 8);
      const S = (v1 + v2) * t, end = h0 * 60 + t * 60;
      const ans = jam(Math.floor(end / 60), end % 60);
      const alt = [end + 30, end - 30, end + 60, end - 60, end + 15].map((m) => jam(Math.floor(m / 60), m % 60));
      const o = [ans]; for (const a of alt) if (o.length < 5 && !o.includes(a)) o.push(a);
      return Q('Soal Cerita', `Kota A dan B berjarak ${S} km. Dimas berangkat dari A menuju B dengan kecepatan ${v1} km/jam, dan pada saat yang sama Eko berangkat dari B menuju A dengan kecepatan ${v2} km/jam. Keduanya berangkat pukul ${jam(h0, 0)}. Pukul berapa mereka berpapasan?`, o,
        `Saat berpapasan, jumlah jarak tempuh keduanya = jarak A–B.\nWaktu = jarak : (v₁ + v₂) = ${S} : (${v1} + ${v2}) = ${S} : ${v1 + v2} = ${fmt(t)} jam.\nPukul ${jam(h0, 0)} + ${fmt(t)} jam = pukul ${ans}.`);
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
  // spec = { sh: bentuk, rot: derajat (searah jarum jam), f: 0 kosong | 1 arsir | 2 penuh, n: jumlah }
  const ORIENT = ['arrow', 'tri', 'flag', 'sqh', 'cirh'];
  const PLAIN = ['circle', 'square', 'diamond', 'star', 'hex', 'tri'];
  const SYM = { arrow: 360, flag: 360, sqh: 360, cirh: 360, tri: 120, circle: 1, square: 90, diamond: 90, star: 72, hex: 60 };
  const NAMA = { arrow: 'panah', tri: 'segitiga', flag: 'bentuk L', sqh: 'persegi setengah hitam', cirh: 'lingkaran setengah hitam', circle: 'lingkaran', square: 'persegi', diamond: 'belah ketupat', star: 'bintang', hex: 'segi enam' };
  const FILL = ['kosong', 'arsir', 'hitam'];
  const HALF = ['sqh', 'cirh'];
  // bentuk setengah-hitam tidak boleh diisi penuh (arahnya jadi tak terlihat) → arsir
  const norm = (s) => { const m = SYM[s.sh] || 360; let r = ((s.rot % 360) + 360) % 360; r = m === 1 ? 0 : r % m; const f = HALF.includes(s.sh) && s.f === 2 ? 1 : s.f; return { sh: s.sh, rot: r, f, n: s.n || 1 }; };
  const key = (s) => { const k = norm(s); return `${k.sh}|${k.rot}|${k.f}|${k.n}`; };
  const starPts = (() => { const p = []; for (let i = 0; i < 10; i++) { const r = i % 2 ? 17 : 40, a = -Math.PI / 2 + (i * Math.PI) / 5; p.push(`${(50 + r * Math.cos(a)).toFixed(1)},${(52 + r * Math.sin(a)).toFixed(1)}`); } return p.join(' '); })();
  function shapeEl(sh, f) {
    const fill = f === 2 ? 'currentColor' : f === 1 ? 'url(#hatch)' : 'var(--fig-bg, #fff)';
    const a = `style="fill:${fill}" stroke="currentColor" stroke-width="2.4" vector-effect="non-scaling-stroke" stroke-linejoin="round"`;
    switch (sh) {
      case 'arrow': return `<polygon points="50,10 82,44 62,44 62,90 38,90 38,44 18,44" ${a}/>`;
      case 'tri': return `<polygon points="50,12 88,84 12,84" ${a}/>`;
      case 'flag': return `<polygon points="24,12 44,12 44,68 84,68 84,88 24,88" ${a}/>`;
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
    const n = spec.n || 1, sc = n === 1 ? 1 : 0.42;
    const body = LAYOUT[n].map(([cx, cy]) => `<g transform="translate(${cx - 50 * sc} ${cy - 50 * sc}) scale(${sc}) rotate(${spec.rot || 0} 50 50)">${shapeEl(spec.sh, spec.f)}</g>`).join('');
    const al = label || `${n > 1 ? n + ' ' : ''}${NAMA[spec.sh]}, ${FILL[spec.f]}, putaran ${norm(spec).rot}°`;
    return `<svg class="fig-svg" viewBox="0 0 100 100" role="img" aria-label="${al}">${body}</svg>`;
  }
  function uniqueOpts(ans, cands) {
    const out = [ans], keys = new Set([key(ans)]);
    for (const c of cands) { if (out.length >= 5) break; const k = key(c); if (!keys.has(k)) { keys.add(k); out.push(c); } }
    let guard = 0;
    while (out.length < 5 && guard++ < 50) {
      const c = { ...ans, rot: (ans.rot || 0) + pick([45, 90, 135, 180, 225, 270]), f: Math.random() < 0.5 ? ans.f : (ans.f + 1) % 3 };
      const k = key(c); if (!keys.has(k)) { keys.add(k); out.push(c); }
    }
    return out.map((s) => ({ fig: norm(s) }));
  }
  const arah = (d) => (d > 0 ? `${d}° searah jarum jam` : `${-d}° berlawanan arah jarum jam`);

  function figSerial() {
    const type = pick(['rot', 'rotfill', 'shapecycle', 'count']);
    let items = [], ans, p;
    if (type === 'rot' || type === 'rotfill') {
      const sh = type === 'rotfill' ? pick(['arrow', 'tri', 'flag']) : pick(ORIENT), steps = ['arrow', 'flag'].includes(sh) ? [45, 90, -45, -90, 135] : [90, -90];
      const s = pick(steps), r0 = pick([0, 45, 90, 180]), f0 = HALF.includes(sh) ? 0 : pick([0, 2]), f1 = type === 'rotfill' ? 2 - f0 : f0;
      for (let i = 0; i < 4; i++) items.push({ sh, rot: r0 + i * s, f: i % 2 ? f1 : f0, n: 1 });
      ans = { sh, rot: r0 + 4 * s, f: f0, n: 1 };
      const c = [{ ...ans, rot: r0 + 3 * s }, { ...ans, rot: r0 + 5 * s }, { ...ans, rot: r0 + 4 * s + 180 }, { ...ans, f: f1 === f0 ? (f0 ? 0 : 2) : f1 }, { ...ans, rot: r0 - 4 * s }, { ...ans, rot: r0 + 3 * s, f: f1 }];
      p = `Setiap langkah, ${NAMA[sh]} diputar ${arah(s)}.` + (type === 'rotfill' ? `\nIsinya bergantian ${FILL[f0]}–${FILL[f1]}; gambar kelima kembali ${FILL[f0]}.` : `\nIsinya tetap ${FILL[f0]}.`) + `\nJadi gambar berikutnya diputar ${arah(s)} dari gambar keempat.`;
      return Q('Figural Serial', `Gambar manakah yang tepat untuk melanjutkan pola berikut?`, uniqueOpts(ans, c), p, { fig: { type: 'seq', items: items.concat([null]) } });
    }
    if (type === 'shapecycle') {
      const shs = []; while (shs.length < 3) { const s = pick(['circle', 'square', 'tri', 'star', 'hex', 'diamond']); if (!shs.includes(s)) shs.push(s); }
      const fl = pick([[0, 2], [2, 1], [1, 0]]);
      for (let i = 0; i < 5; i++) items.push({ sh: shs[i % 3], rot: 0, f: fl[i % 2], n: 1 });
      ans = { sh: shs[5 % 3], rot: 0, f: fl[5 % 2], n: 1 };
      const c = [{ ...ans, f: fl[0] }, { ...ans, sh: shs[0] }, { ...ans, sh: shs[1], f: fl[1] }, { ...ans, sh: shs[0], f: fl[0] }, { ...ans, f: 3 - fl[0] - fl[1] }];
      p = `Ada dua pola sekaligus:\n• Bentuk berulang tiap 3 gambar: ${shs.map((s) => NAMA[s]).join(' → ')}.\n• Isi bergantian tiap 2 gambar: ${FILL[fl[0]]} → ${FILL[fl[1]]}.\nGambar keenam: bentuk ke-3 (${NAMA[shs[2]]}) dengan isi ${FILL[fl[1]]}.`;
      return Q('Figural Serial', `Gambar manakah yang tepat untuk melanjutkan pola berikut?`, uniqueOpts(ans, c), p, { fig: { type: 'seq', items: items.concat([null]) } });
    }
    // count
    const sh = pick(['circle', 'square', 'star', 'tri', 'diamond']), f0 = pick([0, 2]), f1 = 2 - f0;
    for (let i = 0; i < 4; i++) items.push({ sh, rot: 0, f: i % 2 ? f1 : f0, n: i + 1 });
    ans = { sh, rot: 0, f: f0, n: 5 };
    const c = [{ ...ans, f: f1 }, { ...ans, n: 4 }, { ...ans, n: 4, f: f0 }, { ...ans, n: 3 }, { ...ans, sh: sh === 'circle' ? 'square' : 'circle' }];
    p = `Jumlah ${NAMA[sh]} bertambah satu setiap langkah (1, 2, 3, 4 → 5), dan isinya bergantian ${FILL[f0]}–${FILL[f1]}.\nGambar kelima: 5 ${NAMA[sh]} dengan isi ${FILL[f0]}.`;
    return Q('Figural Serial', `Gambar manakah yang tepat untuk melanjutkan pola berikut?`, uniqueOpts(ans, c), p, { fig: { type: 'seq', items: items.concat([null]) } });
  }

  const TRANS = [
    { k: 'rot90', d: 'diputar 90° searah jarum jam', f: (s) => ({ ...s, rot: s.rot + 90 }), needO: true },
    { k: 'rotm90', d: 'diputar 90° berlawanan arah jarum jam', f: (s) => ({ ...s, rot: s.rot - 90 }), needO: true },
    { k: 'rot180', d: 'diputar 180°', f: (s) => ({ ...s, rot: s.rot + 180 }), needO: true },
    { k: 'fill', d: 'isinya berubah dari kosong menjadi hitam (atau sebaliknya)', f: (s) => ({ ...s, f: s.f === 2 ? 0 : 2 }) },
    { k: 'plus', d: 'jumlah bentuknya bertambah satu', f: (s) => ({ ...s, n: Math.min(5, (s.n || 1) + 1) }) },
  ];
  function figAnalogi() {
    const t1 = pick(TRANS.filter((t) => t.needO)), useTwo = Math.random() < 0.55;
    const t2 = useTwo ? pick(TRANS.filter((t) => !t.needO)) : null;
    const pool = t2 && t2.k === 'fill' ? ['arrow', 'tri', 'flag'] : ORIENT;
    const shA = pick(pool), shC = pick(pool.filter((s) => s !== shA));
    const A = { sh: shA, rot: pick([0, 90, 180]), f: HALF.includes(shA) ? 0 : pick([0, 2]), n: 1 };
    const C = { sh: shC, rot: pick([0, 90, 270]), f: HALF.includes(shC) ? 0 : pick([0, 2]), n: 1 };
    const T = (s) => (t2 ? t2.f(t1.f(s)) : t1.f(s));
    const B = T(A), ans = T(C);
    const c = TRANS.filter((t) => t !== t1 && t !== t2).map((t) => (t2 ? t2.f(t.f(C)) : t.f(C)));
    c.push(t1.f(C), C, { ...ans, rot: ans.rot + 180 }, { ...ans, f: 1 });
    const p = `Dari gambar pertama ke gambar kedua: ${t1.d}${t2 ? `, lalu ${t2.d}` : ''}.\nTerapkan perubahan yang sama pada gambar ketiga untuk mendapatkan jawabannya.\nTips: cek satu atribut per langkah—arah, isi, lalu jumlah.`;
    return Q('Figural Analogi', `Gambar pertama berhubungan dengan gambar kedua. Gambar ketiga berhubungan dengan gambar mana dengan cara yang sama?`, uniqueOpts(ans, c), p, { fig: { type: 'ana', items: [A, B, C, null] } });
  }

  function figMatriks() {
    const type = pick(['rowshape_colcount', 'latin_rowfill', 'rowfill_colshape']);
    const shs = []; while (shs.length < 3) { const s = pick(['circle', 'square', 'tri', 'star', 'hex', 'diamond']); if (!shs.includes(s)) shs.push(s); }
    const cell = [], fl = pick([[0, 1, 2], [2, 0, 1], [1, 2, 0]]);
    let p;
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
      if (type === 'rowshape_colcount') cell.push({ sh: shs[r], rot: 0, f: fl[0], n: c + 1 });
      else if (type === 'latin_rowfill') cell.push({ sh: shs[(r + c) % 3], rot: 0, f: fl[r], n: 1 });
      else cell.push({ sh: shs[c], rot: 0, f: fl[r], n: r + 1 });
    }
    const ans = cell[8];
    if (type === 'rowshape_colcount') p = `Setiap baris memakai satu bentuk (${shs.map((s) => NAMA[s]).join(', ')}), dan jumlah bentuk bertambah per kolom (1, 2, 3).\nSel kanan bawah: 3 ${NAMA[shs[2]]} dengan isi ${FILL[fl[0]]}.`;
    else if (type === 'latin_rowfill') p = `Setiap bentuk muncul tepat sekali di tiap baris dan tiap kolom, dan isi ditentukan oleh baris (baris 3: ${FILL[fl[2]]}).\nBaris ketiga sudah memuat ${NAMA[cell[6].sh]} dan ${NAMA[cell[7].sh]}, jadi yang kurang adalah ${NAMA[ans.sh]} dengan isi ${FILL[fl[2]]}.`;
    else p = `Bentuk ditentukan oleh kolom (kolom 3: ${NAMA[shs[2]]}). Isi dan jumlah ditentukan oleh baris (baris 3: ${FILL[fl[2]]}, 3 buah).\nJadi sel kanan bawah: 3 ${NAMA[shs[2]]} dengan isi ${FILL[fl[2]]}.`;
    const c = [{ ...ans, n: ans.n === 1 ? 2 : ans.n - 1 }, { ...ans, sh: cell[7].sh }, { ...ans, f: (ans.f + 1) % 3 }, { ...ans, sh: cell[6].sh, f: (ans.f + 2) % 3 }, { ...ans, n: (ans.n % 3) + 1, f: (ans.f + 1) % 3 }];
    return Q('Penalaran Matriks', `Gambar manakah yang tepat untuk mengisi kotak bertanda tanya?`, uniqueOpts(ans, c), p, { fig: { type: 'mat', items: cell.slice(0, 8).concat([null]) } });
  }

  const MAKERS = { 'Deret Angka': deret, 'Berhitung': berhitung, 'Perbandingan Kuantitatif': perbandingan, 'Soal Cerita': soalCerita, 'Figural Serial': figSerial, 'Figural Analogi': figAnalogi, 'Penalaran Matriks': figMatriks };
  window.GEN = {
    subs: Object.keys(MAKERS),
    make: (sub) => MAKERS[sub](),
    svg,
  };
})();
