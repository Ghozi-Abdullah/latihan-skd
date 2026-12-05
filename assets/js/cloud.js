/* =====================================================================
   CLOUD: lapisan data online (Supabase).
   Semua pemanggilan ke server lewat file ini, supaya halaman lain
   cukup memakai fungsi-fungsi sederhana di window.CLOUD.
   ===================================================================== */
(function () {
  const C = window.SKD_CONFIG || {};
  const enabled = !!((C.SUPABASE_URL && C.SUPABASE_KEY) || window.SKD_MOCK);
  const DOMAIN = (C.EMAIL_DOMAIN || 'akun.latihanskd.app').toLowerCase();
  const USER_RE = /^[a-z0-9_]{3,20}$/;
  const L = {};
  const emit = (ev, d) => (L[ev] || []).forEach((f) => { try { f(d); } catch (e) { console.error(e); } });
  let sb = null, user = null, profile = null, ready = false, loggingIn = false;

  // Pustaka Supabase (±220 KB) hanya diunduh bila akun online diaktifkan.
  function loadLib() {
    return new Promise((res, rej) => {
      const s = document.createElement('script');
      s.src = 'assets/js/vendor/supabase.js?v=7'; s.onload = res; s.onerror = () => rej(new Error('Gagal memuat pustaka Supabase.'));
      document.head.appendChild(s);
    });
  }
  const emailOf = (u) => `${u.toLowerCase()}@${DOMAIN}`;
  function err(e) {
    const m = String((e && (e.message || e.msg || e.error_description)) || e || '');
    const code = e && (e.code || e.error_code);
    if (/Invalid login credentials/i.test(m)) return new Error('Username atau kata sandi salah.');
    if (/already registered|already exists|duplicate key.*username/i.test(m)) return new Error('Username sudah dipakai. Pilih username lain.');
    if (/Database error saving new user/i.test(m)) return new Error('Server menolak pendaftaran: pendaftaran mungkin ditutup, kode undangan salah, atau username sudah dipakai.');
    if (/Signups not allowed/i.test(m)) return new Error('Pendaftaran dimatikan di pengaturan Supabase. Admin perlu menyalakan "Allow new users to sign up".');
    if (/Email not confirmed/i.test(m)) return new Error('Supabase masih meminta konfirmasi email. Admin perlu mematikan "Confirm email" (lihat panduan di README).');
    if (code === 'email_address_invalid' || /Email address .* is invalid/i.test(m)) return new Error('Supabase menolak domain email internal. Admin: ganti EMAIL_DOMAIN di config.js sebelum ada pengguna mendaftar.');
    if (code === 'email_address_not_authorized') return new Error('Supabase mencoba mengirim email. Admin perlu mematikan "Confirm email" di Authentication → Sign In / Providers → Email.');
    if (/Password should be|weak_password/i.test(m)) return new Error('Kata sandi terlalu lemah. Gunakan minimal 8 karakter.');
    if (/Failed to fetch|NetworkError|network/i.test(m)) return new Error('Tidak bisa terhubung ke server. Periksa koneksi internet atau alamat Supabase di config.js.');
    if (/JWT|session/i.test(m) && /expired|invalid|missing/i.test(m)) return new Error('Sesi berakhir. Silakan masuk lagi.');
    if (/row-level security/i.test(m)) return new Error('Akses ditolak. Akunmu mungkin dinonaktifkan atau bukan admin.');
    return new Error(m || 'Terjadi kesalahan.');
  }
  const ok = ({ data, error }) => { if (error) throw err(error); return data; };
  const rpc = async (fn, args) => ok(await sb.rpc(fn, args || {}));
  const need = () => { if (!user) throw new Error('Silakan masuk dulu.'); };

  async function loadProfile() {
    if (!user) return null;
    const { data } = await sb.from('profiles').select('*').eq('id', user.id).maybeSingle();
    return data || null;
  }
  let setting = Promise.resolve();
  function setUser(u) {
    setting = setting.then(async () => {
      user = u || null;
      profile = user ? await loadProfile() : null;
      if (profile && profile.banned) { emit('banned', profile); }
      emit('auth', { user, profile });
    });
    return setting;
  }

  const CLOUD = {
    enabled,
    get user() { return user; },
    get profile() { return profile; },
    get isAdmin() { return !!(profile && profile.role === 'admin' && !profile.banned); },
    get ready() { return ready; },
    on(ev, f) { (L[ev] = L[ev] || []).push(f); },
    USER_RE,

    async init() {
      if (!enabled) { ready = true; emit('auth', { user: null, profile: null }); return; }
      try {
        if (!window.SKD_MOCK && !window.supabase) await loadLib();
        sb = window.SKD_MOCK ? window.SKD_MOCK.createClient() : window.supabase.createClient(C.SUPABASE_URL, C.SUPABASE_KEY, { auth: { persistSession: true, autoRefreshToken: true, storageKey: 'skd-auth' } });
        const { data } = await sb.auth.getSession();
        await setUser(data && data.session ? data.session.user : null);
        // Jangan memanggil Supabase langsung di dalam callback ini (bisa macet); tunda dengan setTimeout.
        sb.auth.onAuthStateChange((ev, session) => {
          setTimeout(() => {
            if (loggingIn) return; // login() sedang mengurus sendiri
            if (ev === 'SIGNED_OUT') { if (user) setUser(null); }
            else if (session && (!user || session.user.id !== user.id)) setUser(session.user);
          }, 0);
        });
      } catch (e) { console.error(e); emit('error', err(e)); await setUser(null); }
      ready = true;
    },

    /* ---------- akun ---------- */
    async registrationStatus() { return rpc('registration_status'); },
    async usernameAvailable(name) { return rpc('username_available', { name: name.toLowerCase() }); },
    async register({ username, password, display, invite }) {
      const u = (username || '').trim().toLowerCase();
      if (!USER_RE.test(u)) throw new Error('Username 3–20 karakter: huruf kecil, angka, atau garis bawah (_).');
      if ((password || '').length < 8) throw new Error('Kata sandi minimal 8 karakter.');
      const st = await this.registrationStatus();
      if (st && st.has_admin && !st.open) throw new Error('Pendaftaran sedang ditutup oleh admin.');
      if (st && st.has_admin && st.code_required && !(invite || '').trim()) throw new Error('Pendaftaran memerlukan kode undangan dari admin.');
      if (!(await this.usernameAvailable(u))) throw new Error('Username sudah dipakai. Pilih username lain.');
      loggingIn = true;
      try {
        const { data, error } = await sb.auth.signUp({ email: emailOf(u), password, options: { data: { username: u, display_name: (display || '').trim().slice(0, 40), invite: (invite || '').trim() } } });
        if (error) throw err(error);
        if (!data.session) throw new Error('Akun dibuat, tetapi Supabase masih meminta konfirmasi email. Admin perlu mematikan "Confirm email" (lihat panduan di README), lalu coba masuk.');
        await setUser(data.session.user);
      } finally { setTimeout(() => { loggingIn = false; }, 50); }
      return profile;
    },
    async login({ username, password }) {
      const u = (username || '').trim().toLowerCase();
      if (!u || !password) throw new Error('Isi username dan kata sandi.');
      loggingIn = true;
      try {
        const { data, error } = await sb.auth.signInWithPassword({ email: emailOf(u), password });
        if (error) throw err(error);
        // periksa status akun sebelum mengumumkan login
        const { data: pr } = await sb.from('profiles').select('banned').eq('id', data.user.id).maybeSingle();
        if (!pr) { await sb.auth.signOut(); throw new Error('Profil akun tidak ditemukan. Pastikan skrip supabase/setup.sql sudah dijalankan.'); }
        if (pr.banned) { await sb.auth.signOut(); throw new Error('Akun ini sedang dinonaktifkan oleh admin.'); }
        await setUser(data.user);
      } finally { setTimeout(() => { loggingIn = false; }, 50); }
      return profile;
    },
    async logout() { if (sb) await sb.auth.signOut(); await setUser(null); },
    async changePassword(pw) {
      need(); if ((pw || '').length < 8) throw new Error('Kata sandi minimal 8 karakter.');
      const { error } = await sb.auth.updateUser({ password: pw }); if (error) throw err(error);
    },
    async refreshProfile() { profile = await loadProfile(); emit('profile', profile); return profile; },
    async updateProfile(fields) {
      need();
      const data = ok(await sb.from('profiles').update(fields).eq('id', user.id).select('*').maybeSingle());
      if (data) { profile = data; emit('profile', profile); }
      return profile;
    },

    /* ---------- progres ---------- */
    async pullProgress() { need(); return ok(await sb.from('progress').select('data, updated_at').eq('user_id', user.id).maybeSingle()); },
    async pushProgress(data) { need(); return ok(await sb.from('progress').upsert({ user_id: user.id, data, updated_at: new Date().toISOString() }, { onConflict: 'user_id' })); },

    /* ---------- konten ---------- */
    async announcements() { return ok(await sb.from('announcements').select('id, title, body, created_at').eq('active', true).order('created_at', { ascending: false }).limit(3)) || []; },
    async customQuestions() { if (!user) return []; return ok(await sb.from('custom_questions').select('id, s, sub, q, o, a, p').eq('active', true).order('id', { ascending: true }).limit(1000)) || []; },

    /* ---------- peringkat ---------- */
    async leaderboard(kind, weekKey) {
      need();
      const cols = 'id, username, display_name, tasks_done, tasks_week, active_days, streak, rajin, xp, rating, wins, matches, answered, best_tryout, last_seen';
      let q = sb.from('profiles').select(cols).eq('banned', false);
      if (kind === 'minggu') q = q.eq('week_key', weekKey).gt('tasks_week', 0).order('tasks_week', { ascending: false });
      else if (kind === 'arena') q = q.gt('matches', 0).order('rating', { ascending: false });
      else q = q.order('rajin', { ascending: false });
      return ok(await q.limit(100)) || [];
    },
    async names(ids) {
      if (!ids.length) return {};
      const rows = ok(await sb.from('profiles').select('id, username, display_name').in('id', ids)) || [];
      return Object.fromEntries(rows.map((r) => [r.id, r]));
    },
    async dailyBoard(day) {
      need();
      const rows = ok(await sb.from('daily_scores').select('user_id, score, correct, ms').eq('day', day).order('score', { ascending: false }).order('ms', { ascending: true }).limit(50)) || [];
      const nm = await this.names(rows.map((r) => r.user_id));
      return rows.map((r) => Object.assign({}, r, nm[r.user_id] || { username: '?', display_name: '' }));
    },
    async submitDaily(score, correct, ms) { need(); return rpc('submit_daily', { p_score: score, p_correct: correct, p_ms: ms }); },
    async saveMatch(row) { need(); return ok(await sb.from('match_results').insert(Object.assign({ user_id: user.id }, row))); },

    /* ---------- admin ---------- */
    admin: {
      async users() { return ok(await sb.from('profiles').select('*').order('created_at', { ascending: true }).limit(1000)) || []; },
      async progressOf(id) { return ok(await sb.from('progress').select('data, updated_at').eq('user_id', id).maybeSingle()); },
      setRole: (id, role) => rpc('admin_set_role', { target: id, new_role: role }),
      setBanned: (id, b) => rpc('admin_set_banned', { target: id, is_banned: b }),
      setPassword: (id, pw) => rpc('admin_set_password', { target: id, new_password: pw }),
      resetProgress: (id) => rpc('admin_reset_progress', { target: id }),
      deleteUser: (id) => rpc('admin_delete_user', { target: id }),
      getRegistration: () => rpc('admin_get_registration'),
      setRegistration: (open, code) => rpc('admin_set_registration', { is_open: open, invite_code: code || '' }),
      async announcements() { return ok(await sb.from('announcements').select('*').order('created_at', { ascending: false }).limit(100)) || []; },
      async addAnnouncement(title, body) { return ok(await sb.from('announcements').insert({ title, body, created_by: user.id })); },
      async setAnnouncement(id, fields) { return ok(await sb.from('announcements').update(fields).eq('id', id)); },
      async deleteAnnouncement(id) { return ok(await sb.from('announcements').delete().eq('id', id)); },
      async questions() { return ok(await sb.from('custom_questions').select('*').order('id', { ascending: false }).limit(1000)) || []; },
      async addQuestion(q) { return ok(await sb.from('custom_questions').insert(Object.assign({}, q, { created_by: user.id }))); },
      async setQuestion(id, fields) { return ok(await sb.from('custom_questions').update(fields).eq('id', id)); },
      async deleteQuestion(id) { return ok(await sb.from('custom_questions').delete().eq('id', id)); },
      async matches(limit = 60) {
        const rows = ok(await sb.from('match_results').select('*').order('created_at', { ascending: false }).limit(limit)) || [];
        const nm = await CLOUD.names([...new Set(rows.map((r) => r.user_id))]);
        return rows.map((r) => Object.assign({}, r, { who: nm[r.user_id] }));
      },
      async counts() {
        const day = new Date(Date.now() - 864e5).toISOString();
        const a = await sb.from('profiles').select('id', { count: 'exact', head: true });
        const b = await sb.from('profiles').select('id', { count: 'exact', head: true }).gte('last_seen', day);
        const c = await sb.from('match_results').select('id', { count: 'exact', head: true });
        return { users: a.count || 0, active: b.count || 0, matches: c.count || 0 };
      },
    },

    /* ---------- realtime (Arena online) ---------- */
    channel(name, key) {
      if (!sb) throw new Error('Server belum siap.');
      const ch = sb.channel(name, { config: { broadcast: { self: false }, presence: { key: key || (user && user.id) || 'tamu' } } });
      const norm = () => { const st = ch.presenceState(); return Object.keys(st).map((k) => Object.assign({ key: k }, st[k][st[k].length - 1])); };
      const w = {
        on(ev, cb) { ch.on('broadcast', { event: ev }, (m) => cb(m.payload)); return w; },
        onPresence(cb) { ch.on('presence', { event: 'sync' }, () => cb(norm())); return w; },
        subscribe() {
          return new Promise((res, rej) => {
            let done = false;
            ch.subscribe((st) => {
              if (done) return;
              if (st === 'SUBSCRIBED') { done = true; res(w); } else if (st === 'CHANNEL_ERROR' || st === 'TIMED_OUT' || st === 'CLOSED') { done = true; rej(new Error('Gagal tersambung ke Arena online.')); }
            });
          });
        },
        track: (state) => ch.track(state),
        send: (ev, payload) => ch.send({ type: 'broadcast', event: ev, payload }),
        members: norm,
        leave() { try { sb.removeChannel(ch); } catch (e) { /* abaikan */ } },
      };
      return w;
    },
  };
  window.CLOUD = CLOUD;
})();
