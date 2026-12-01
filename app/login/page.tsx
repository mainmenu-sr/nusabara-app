import { supa } from '@/lib/supabase';
import { login, daftar } from '../actions';

export default async function Login({ searchParams }: { searchParams: Promise<{ error?: string; mode?: string }> }) {
  const { error, mode } = await searchParams;
  const db = await supa();
  const { data: cnt } = await db.rpc('nsb_owner_count');
  const belumAda = Number(cnt) === 0;
  const daftarMode = belumAda && mode === 'daftar';
  return (
    <form action={daftarMode ? daftar : login} className="login">
      <h2>Nusabara Supply Chain</h2>
      <p className="sub">{daftarMode ? 'Buat akun pemilik (hanya sekali)' : 'Masuk untuk melanjutkan'}</p>
      {error && <div className="err">{error}</div>}
      {belumAda && !daftarMode && <div className="note">Belum ada akun. <a href="/login?mode=daftar"><b>Buat akun pemilik</b></a></div>}
      <label>Username</label>
      <input name="username" required autoComplete="username" autoCapitalize="none" />
      <div style={{ height: 12 }} />
      <label>Password</label>
      <input name="password" type="password" required minLength={6} autoComplete={daftarMode ? 'new-password' : 'current-password'} />
      {daftarMode && (<>
        <div style={{ height: 12 }} />
        <label>Ulangi password</label>
        <input name="password2" type="password" required minLength={6} autoComplete="new-password" />
      </>)}
      <div style={{ height: 16 }} />
      <button style={{ width: '100%' }}>{daftarMode ? 'Buat akun & masuk' : 'Masuk'}</button>
    </form>
  );
}
