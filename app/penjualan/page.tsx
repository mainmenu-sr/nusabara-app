import { supa } from '@/lib/supabase';
import { rp, tgl } from '@/lib/format';

export default async function Penjualan() {
  const db = await supa();
  const { data } = await db.from('nsb_v_invoice').select('*').order('tanggal', { ascending: false }).order('no_invoice', { ascending: false });
  const { data: lines } = await db.from('nsb_v_penjualan').select('no_invoice,total,hpp_total,laba');
  const agg: Record<string, { hpp: number; laba: number }> = {};
  (lines ?? []).forEach((l: any) => {
    const a = (agg[l.no_invoice] ??= { hpp: 0, laba: 0 });
    a.hpp += Number(l.hpp_total); a.laba += Number(l.laba);
  });
  return (
    <>
      <h2>Penjualan</h2>
      <p className="sub">Daftar invoice. Pembayaran otomatis dari menu Kas.</p>
      <p><a className="btn" href="/penjualan/baru">+ Buat invoice baru</a></p>
      <div className="card">
        <table>
          <thead><tr><th>No. Invoice</th><th>Tanggal</th><th>Pelanggan</th><th>Jatuh tempo</th><th className="r">Total</th><th className="r">Laba</th><th>Status</th></tr></thead>
          <tbody>
            {(data ?? []).map((r: any) => (
              <tr key={r.no_invoice}>
                <td><a href={'/invoice/' + encodeURIComponent(r.no_invoice)}>{r.no_invoice}</a></td>
                <td>{tgl(r.tanggal)}</td><td>{r.pelanggan}</td><td>{tgl(r.jatuh_tempo)}</td>
                <td className="r">{rp(r.total_tagihan)}</td><td className="r">{rp(agg[r.no_invoice]?.laba)}</td>
                <td><span className={'tag ' + (r.status === 'Lunas' ? 'ok' : r.hari_terlambat > 0 ? 'bad' : 'warn')}>{r.status}{r.hari_terlambat > 0 ? ` · telat ${r.hari_terlambat} hr` : ''}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
