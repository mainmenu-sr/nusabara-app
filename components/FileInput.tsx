'use client';

// Input foto/PDF. Foto dari kamera HP otomatis dikecilkan agar tidak melebihi batas unggah.
export default function FileInput({ name, label }: { name: string; label: string }) {
  async function onChange(e: React.ChangeEvent<HTMLInputElement>) {
    const input = e.target;
    const f = input.files?.[0];
    if (!f || !f.type.startsWith('image/') || f.size < 700_000) return;
    try {
      const bmp = await createImageBitmap(f);
      const scale = Math.min(1, 1800 / Math.max(bmp.width, bmp.height));
      const c = document.createElement('canvas');
      c.width = Math.round(bmp.width * scale);
      c.height = Math.round(bmp.height * scale);
      c.getContext('2d')!.drawImage(bmp, 0, 0, c.width, c.height);
      const blob: Blob | null = await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.8));
      if (!blob) return;
      const dt = new DataTransfer();
      dt.items.add(new File([blob], f.name.replace(/\.[^.]+$/, '') + '.jpg', { type: 'image/jpeg' }));
      input.files = dt.files;
    } catch {}
  }
  return (
    <div>
      <label>{label}</label>
      <input type="file" name={name} accept="image/*,application/pdf" onChange={onChange} />
    </div>
  );
}
