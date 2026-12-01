import './globals.css';
import type { Metadata } from 'next';
import { supa } from '@/lib/supabase';
import { logout } from './actions';

export const metadata: Metadata = { title: 'Nusabara Supply Chain', description: 'Aplikasi stok, penjualan, kas, dan laporan' };
export const dynamic = 'force-dynamic';

const MENU = [
  ['/', 'Dashboard'], ['/penjualan', 'Penjualan'], ['/pembelian', 'Pembelian'], ['/stok', 'Stok'],
  ['/kas', 'Kas'], ['/piutang', 'Piutang'], ['/laporan', 'Laporan'], ['/bukti', 'Bukti'], ['/master', 'Master Data'], ['/pengaturan', 'Pengaturan'],
];

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const db = await supa();
  const { data } = await db.auth.getUser();
  return (
    <html lang="id">
      <body>
        {data.user ? (
          <div className="shell">
            <nav className="side">
              <h1>NUSABARA</h1>
              {MENU.map(([h, t]) => <a key={h} href={h}>{t}</a>)}
              <form action={logout}><button className="sec" style={{ width: '100%' }}>Keluar</button></form>
            </nav>
            <main className="main">{children}</main>
          </div>
        ) : children}
      </body>
    </html>
  );
}
