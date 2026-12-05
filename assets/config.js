/* =====================================================================
   Pengaturan akun online (Supabase). Lihat panduan di README.md,
   bagian "Mengaktifkan akun online".

   Biarkan SUPABASE_URL dan SUPABASE_KEY kosong untuk memakai situs
   tanpa akun: semua fitur tetap jalan, progres hanya tersimpan di
   perangkat masing-masing.

   Kunci "publishable/anon" memang aman ditaruh di situs publik:
   data dilindungi aturan keamanan (RLS) dari skrip supabase/setup.sql.
   JANGAN pernah menaruh kunci "service_role" / "secret" di sini.
   ===================================================================== */
window.SKD_CONFIG = {
  SUPABASE_URL: 'https://deycdlmdbsngpbgzviox.supabase.co',
  SUPABASE_KEY: 'sb_publishable_Z4ZAC-DICgCWuFfCLKKzwg_uO28yC9e', // Publishable key, aman di situs publik
  // Domain email internal untuk login dengan username. Tidak pernah dikirimi email.
  // Jangan diubah setelah ada pengguna yang mendaftar.
  EMAIL_DOMAIN: 'akun.latihanskd.app',
};
