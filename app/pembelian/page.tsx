import { supa } from '@/lib/supabase';
import { rp, tgl, num } from '@/lib/format';
import { hapusFaktur } from '../actions';

export default async function Pembelian() {
  const db = await supa();
  const { data } = await db.from('nsb_v_pembelian_sisa').select('*').order('tanggal', { ascending: false }).order('id');
  return (
    <>
      <h2>Pembelian</h2>
      <p className="sub">HPP per unit sudah termasuk PPN. Kolom terpakai dan sisa dihitung otomatis (FIFO).</p>
      <p><a className="btn" href="/pembelian/baru">+ Input faktur pembelian</a></p>
      <div className="card">
        <table>
          <thead><tr><th>Tanggal</th><th>No. Faktur</th><th>Supplier</th><th>Barang</th><th className="r">Qty</th><th className="r">Total bayar</th><th className="r">HPP/unit</th><th className="r">Terpakai</th><th className="r">Sisa</th><th className="r">Nilai sisa</th><th></th></tr></thead>
          <tbody>
            {(data ?? []).map((r: any) => (
              <tr key={r.id}>
                <td>{tgl(r.tanggal)}</td><td>{r.no_faktur}</td><td>{r.supplier}</td><td>{r.nama_produk}</td>
                <td className="r">{num(r.qty)}</td><td className="r">{rp(r.total_bayar)}</td><td className="r">{rp(r.hpp_unit)}</td>
                <td className="r">{num(r.terpakai)}</td><td className="r">{num(r.sisa_qty)}</td><td className="r">{rp(r.nilai_sisa)}</td>
                <td><form action={hapusFaktur}><input type="hidden" name="no" value={r.no_faktur} /><button className="del" title="Hapus seluruh faktur">Hapus faktur</button></form></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
