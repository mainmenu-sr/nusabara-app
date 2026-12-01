import { supa } from '@/lib/supabase';
import { rp, tgl } from '@/lib/format';

export default async function Piutang() {
  const db = await supa();
  const { data } = await db.from('nsb_v_invoice').select('*').order('tanggal').order('no_invoice');
  const rows = data ?? [];
  const per: Record<string, { tagihan: number; bayar: number; sisa: number; n: number }> = {};
  rows.forEach((r: any) => {
    const p = (per[r.pelanggan] ??= { tagihan: 0, bayar: 0, sisa: 0, n: 0 });
    p.tagihan += Number(r.total_tagihan); p.bayar += Number(r.dibayar); p.sisa += Number(r.sisa);
    if (Number(r.sisa) > 0) p.n++;
  });
  const total = rows.reduce((a: number, r: any) => a + Number(r.sisa), 0);
  return (
    <>
      <h2>Piutang</h2>
      <p className="sub">Pembayaran dari menu Kas otomatis melunasi invoice terlama setiap pelanggan. Sisa tidak akan minus.</p>
      <div className="grid"><div className="kpi"><small>Total piutang</small><b>Rp {rp(total)}</b></div></div>
      <div className="card">
        <h3>Per pelanggan</h3>
        <table>
          <thead><tr><th>Pelanggan</th><th className="r">Total tagihan</th><th className="r">Sudah dibayar</th><th className="r">Sisa</th><th className="r">Invoice belum lunas</th></tr></thead>
          <tbody>{Object.entries(per).map(([k, v]) => <tr key={k}><td>{k}</td><td className="r">{rp(v.tagihan)}</td><td className="r">{rp(v.bayar)}</td><td className="r"><b>{rp(v.sisa)}</b></td><td className="r">{v.n}</td></tr>)}</tbody>
        </table>
      </div>
      <div className="card">
        <h3>Per invoice</h3>
        <table>
          <thead><tr><th>No. Invoice</th><th>Tanggal</th><th>Pelanggan</th><th>Jatuh tempo</th><th className="r">Tagihan</th><th className="r">Dibayar</th><th className="r">Sisa</th><th>Status</th></tr></thead>
          <tbody>
            {rows.map((r: any) => (
              <tr key={r.no_invoice}>
                <td><a href={'/invoice/' + encodeURIComponent(r.no_invoice)}>{r.no_invoice}</a></td><td>{tgl(r.tanggal)}</td><td>{r.pelanggan}</td><td>{tgl(r.jatuh_tempo)}</td>
                <td className="r">{rp(r.total_tagihan)}</td><td className="r">{rp(r.dibayar)}</td><td className="r">{rp(r.sisa)}</td>
                <td><span className={'tag ' + (r.status === 'Lunas' ? 'ok' : r.hari_terlambat > 0 ? 'bad' : 'warn')}>{r.status}{r.hari_terlambat > 0 ? ` · telat ${r.hari_terlambat} hr` : ''}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
