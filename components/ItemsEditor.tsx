'use client';

import { useState } from 'react';

type P = { sku: string; nama: string; ukuran: string | null; satuan: string | null; harga_jual: number };

export default function ItemsEditor({ mode, produk }: { mode: 'jual' | 'beli'; produk: P[] }) {
  const empty = { sku: '', qty: '', harga_khusus: '', harga_kotor: '', potongan_pct: '0' };
  const [rows, setRows] = useState<any[]>([{ ...empty }]);
  const set = (i: number, k: string, v: string) => setRows(rows.map((r, j) => (j === i ? { ...r, [k]: v } : r)));
  const harga = (sku: string) => produk.find((p) => p.sku === sku)?.harga_jual ?? 0;
  const total = rows.reduce((a, r) => {
    const q = Number(r.qty) || 0;
    if (mode === 'jual') return a + q * (Number(r.harga_khusus) || harga(r.sku));
    return a + q * (Number(r.harga_kotor) || 0) * (1 - (Number(r.potongan_pct) || 0) / 100);
  }, 0);
  return (
    <div>
      <input type="hidden" name="items" value={JSON.stringify(rows)} />
      <table>
        <thead>
          <tr>
            <th>Barang</th><th>Qty</th>
            {mode === 'jual' ? <th>Harga khusus (opsional)</th> : <><th>Harga satuan kotor</th><th>Potongan %</th></>}
            <th></th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              <td style={{ minWidth: 240 }}>
                <select value={r.sku} onChange={(e) => set(i, 'sku', e.target.value)} required>
                  <option value="">Pilih barang…</option>
                  {produk.map((p) => (
                    <option key={p.sku} value={p.sku}>{p.nama} {p.ukuran} ({p.sku})</option>
                  ))}
                </select>
              </td>
              <td style={{ width: 90 }}><input type="number" min="0" step="any" value={r.qty} onChange={(e) => set(i, 'qty', e.target.value)} required /></td>
              {mode === 'jual' ? (
                <td style={{ width: 200 }}>
                  <input type="number" min="0" placeholder={r.sku ? 'Harga master ' + harga(r.sku).toLocaleString('id-ID') : ''} value={r.harga_khusus} onChange={(e) => set(i, 'harga_khusus', e.target.value)} />
                </td>
              ) : (
                <>
                  <td style={{ width: 170 }}><input type="number" min="0" value={r.harga_kotor} onChange={(e) => set(i, 'harga_kotor', e.target.value)} required /></td>
                  <td style={{ width: 110 }}><input type="number" min="0" max="100" step="any" value={r.potongan_pct} onChange={(e) => set(i, 'potongan_pct', e.target.value)} /></td>
                </>
              )}
              <td>{rows.length > 1 && <button type="button" className="del" onClick={() => setRows(rows.filter((_, j) => j !== i))}>Hapus</button>}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div style={{ margin: '12px 0', display: 'flex', gap: 12, alignItems: 'center' }}>
        <button type="button" className="sec" onClick={() => setRows([...rows, { ...empty }])}>+ Tambah barang</button>
        <b>{mode === 'jual' ? 'Total' : 'Total sebelum PPN'}: Rp {Math.round(total).toLocaleString('id-ID')}</b>
      </div>
    </div>
  );
}
