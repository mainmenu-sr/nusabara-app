import { supa } from '@/lib/supabase';
import { simpanPengaturan } from '../actions';

const LABEL: Record<string, string> = {
  nama_perusahaan: 'Nama perusahaan', slogan: 'Slogan', alamat: 'Alamat', telepon: 'Telepon', email: 'Email',
  bank: 'Bank', no_rekening: 'No. rekening', atas_nama: 'Atas nama rekening',
  ppn_pembelian: 'PPN pembelian (%) — default form pembelian', ppn_penjualan: 'PPN penjualan (%) — isi 11 bila dikenakan PPN',
  syarat_1: 'Syarat invoice 1', syarat_2: 'Syarat invoice 2', syarat_3: 'Syarat invoice 3', syarat_4: 'Syarat invoice 4',
};
const ORDER = Object.keys(LABEL);

export default async function Pengaturan({ searchParams }: { searchParams: Promise<{ error?: string; ok?: string }> }) {
  const { error, ok } = await searchParams;
  const db = await supa();
  const { data } = await db.from('nsb_settings').select('key,value');
  const V: Record<string, string> = {};
  (data ?? []).forEach((r: any) => (V[r.key] = r.value));
  return (
    <>
      <h2>Pengaturan</h2>
      <p className="sub">Data perusahaan yang tampil di invoice dan parameter perhitungan.</p>
      {error && <div className="err">{error}</div>}
      {ok && <div className="note">Pengaturan tersimpan.</div>}
      <form action={simpanPengaturan} className="card">
        <div className="row">
          {ORDER.map((k) => (
            <div key={k} style={k === 'alamat' || k.startsWith('syarat') ? { gridColumn: '1 / -1' } : undefined}>
              <label>{LABEL[k]}</label>
              <input name={'k_' + k} defaultValue={V[k] ?? ''} />
            </div>
          ))}
        </div>
        <button>Simpan pengaturan</button>
      </form>
    </>
  );
}
