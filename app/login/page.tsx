import { login } from '../actions';

export default async function Login({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  return (
    <form action={login} className="login">
      <h2>Nusabara Supply Chain</h2>
      <p className="sub">Masuk untuk melanjutkan</p>
      {error && <div className="err">{error}</div>}
      <label>Email</label>
      <input name="email" type="email" required autoComplete="username" />
      <div style={{ height: 12 }} />
      <label>Password</label>
      <input name="password" type="password" required autoComplete="current-password" />
      <div style={{ height: 16 }} />
      <button style={{ width: '100%' }}>Masuk</button>
    </form>
  );
}
