import { supa } from '@/lib/supabase';
import { rp, tgl, num } from '@/lib/format';
import PrintButton from '@/components/PrintButton';
import { hapusInvoice } from '../../actions';

export default async function Invoice({ params }: { params: Promise<{ no: string }> }) {
  const no = decodeURIComponent((await params).no);
  const db = await supa();
  const [{ data: lines }, { data: head }, { data: set }] = await Promise.all([
    db.from('nsb_v_penjualan').select('*').eq('no_invoice', no).order('id'),
    db.from('nsb_v_invoice').select('*').eq('no_invoice', no).maybeSingle(),
    db.from('nsb_settings').select('key,value'),
  ]);
  if (!lines || lines.length === 0 || !head) return <p>Invoice tidak ditemukan.</p>;
  const S: Record<string, string> = {};
  (set ?? []).forEach((r: any) => (S[r.key] = r.value));
  const { data: pel } = await db.from('nsb_pelanggan').select('*').eq('nama', head.pelanggan).maybeSingle();
  const sub = lines.reduce((a: number, l: any) => a + Number(l.total), 0);
  const ppnPct = Number(S.ppn_penjualan || 0);
  const ppn = sub * ppnPct / 100;
  return (
    <>
      <div className="noprint" style={{ display: 'flex', gap: 8 }}>
        <PrintButton />
        <a className="btn sec" href="/penjualan">Kembali</a>
        <form action={hapusInvoice}><input type="hidden" name="no" value={no} /><button className="del" type="submit">Hapus invoice</button></form>
      </div>
      <div className="inv">
        <div className="head">
          <div><h2 style={{ margin: 0 }}>{S.nama_perusahaan}</h2><div style={{ color: '#6b7280' }}>{S.slogan}</div>
            <div style={{ fontSize: 12, marginTop: 6, maxWidth: 360 }}>{S.alamat}<br />{S.telepon} · {S.email}</div></div>
          <div style={{ textAlign: 'right' }}><h2 style={{ margin: 0 }}>INVOICE</h2><div>{no}</div><div>Tanggal: {tgl(head.tanggal)}</div><div>Jatuh tempo: {tgl(head.jatuh_tempo)}</div></div>
        </div>
        <p><b>Kepada:</b><br />{pel?.nama_invoice ?? head.pelanggan}<br />{pel?.alamat}<br />{pel?.telepon}</p>
        <table>
          <thead><tr><th>No</th><th>Barang</th><th className="r">Qty</th><th className="r">Harga</th><th className="r">Jumlah</th></tr></thead>
          <tbody>
            {lines.map((l: any, i: number) => (
              <tr key={l.id}><td>{i + 1}</td><td>{l.nama_produk} {l.ukuran}</td><td className="r">{num(l.qty)} {l.satuan}</td><td className="r">{rp(l.harga)}</td><td className="r">{rp(l.total)}</td></tr>
            ))}
            <tr><td colSpan={4} className="r">Subtotal</td><td className="r">{rp(sub)}</td></tr>
            {ppnPct > 0 && <tr><td colSpan={4} className="r">PPN {ppnPct}%</td><td className="r">{rp(ppn)}</td></tr>}
            <tr><td colSpan={4} className="r"><b>Total tagihan</b></td><td className="r"><b>{rp(head.total_tagihan)}</b></td></tr>
            <tr><td colSpan={4} className="r">Sudah dibayar</td><td className="r">{rp(head.dibayar)}</td></tr>
            <tr><td colSpan={4} className="r"><b>Sisa</b></td><td className="r"><b>{rp(head.sisa) === '-' ? '0' : rp(head.sisa)}</b></td></tr>
          </tbody>
        </table>
        <p style={{ fontSize: 12, marginTop: 18 }}>
          <b>Pembayaran:</b> {S.bank} · No. rek {S.no_rekening} a.n. {S.atas_nama}<br />
          {[S.syarat_1, S.syarat_2, S.syarat_3, S.syarat_4].filter(Boolean).map((t, i) => <span key={i}>{i + 1}. {t}<br /></span>)}
        </p>
      </div>
    </>
  );
}
