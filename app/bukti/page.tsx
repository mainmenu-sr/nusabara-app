import { supa } from '@/lib/supabase';
import { uploadBukti, hapusBukti } from '../actions';

const JENIS = ['Faktur Pembelian', 'Invoice Penjualan', 'Bukti Pembayaran Pelanggan', 'Bukti Biaya/Lainnya'];

export default async function Bukti({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  const db = await supa();
  const { data } = await db.from('nsb_bukti').select('*').order('created_at', { ascending: false });
  const rows = data ?? [];
  const paths = rows.map((r: any) => r.file_path).filter(Boolean);
  const signed: Record<string, string> = {};
  if (paths.length) {
    const { data: urls } = await db.storage.from('nsb-bukti').createSignedUrls(paths, 3600);
    (urls ?? []).forEach((u: any) => { if (u.path && u.signedUrl) signed[u.path] = u.signedUrl; });
  }
  return (
    <>
      <h2>Bukti transaksi</h2>
      <p className="sub">Upload foto atau PDF bukti pembelian, penjualan, pembayaran, dan biaya.</p>
      {error && <div className="err">{error}</div>}
      <form action={uploadBukti} className="card">
        <div className="row">
          <div><label>Jenis bukti</label><select name="jenis">{JENIS.map((j) => <option key={j}>{j}</option>)}</select></div>
          <div><label>No. transaksi (faktur / invoice)</label><input name="no_transaksi" /></div>
          <div><label>Keterangan</label><input name="keterangan" /></div>
          <div><label>File gambar / PDF (maks 4 MB)</label><input type="file" name="file" accept="image/*,application/pdf" /></div>
          <div><label>Link Drive (opsional)</label><input name="link_drive" /></div>
        </div>
        <button>Simpan bukti</button>
      </form>
      <div className="card">
        <table>
          <thead><tr><th>Jenis</th><th>No. transaksi</th><th>Keterangan</th><th>File</th><th>Diinput oleh</th><th>Waktu</th><th></th></tr></thead>
          <tbody>
            {rows.map((r: any) => (
              <tr key={r.id}>
                <td>{r.jenis}</td><td>{r.no_transaksi}</td><td>{r.keterangan}</td>
                <td>
                  {r.file_path && signed[r.file_path] && (/\.(png|jpe?g|gif|webp)$/i.test(r.file_path)
                    ? <a href={signed[r.file_path]} target="_blank"><img src={signed[r.file_path]} alt="bukti" style={{ height: 60, borderRadius: 4 }} /></a>
                    : <a href={signed[r.file_path]} target="_blank">Buka file</a>)}
                  {r.link_drive && <div><a href={r.link_drive} target="_blank">Link Drive</a></div>}
                </td>
                <td>{r.diinput_oleh}</td><td>{new Date(r.created_at).toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' })}</td>
                <td><form action={hapusBukti}><input type="hidden" name="id" value={r.id} /><input type="hidden" name="path" value={r.file_path ?? ''} /><button className="del">Hapus</button></form></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
