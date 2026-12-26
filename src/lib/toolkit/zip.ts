/** Writes a plain zip file without compression. Small, and needs no library. */
const table = Uint32Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc32 = (data: Uint8Array) => { let c = 0xffffffff; for (const b of data) c = table[(c ^ b) & 255]! ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };

export function makeZip(files: { name: string; text: string }[], when: Date): Uint8Array<ArrayBuffer> {
  const enc = new TextEncoder();
  const time = (when.getHours() << 11) | (when.getMinutes() << 5) | (when.getSeconds() >> 1);
  const date = ((when.getFullYear() - 1980) << 9) | ((when.getMonth() + 1) << 5) | when.getDate();
  const parts: Uint8Array[] = [];
  const index: Uint8Array[] = [];
  let offset = 0;
  for (const f of files) {
    const [name, data] = [enc.encode(f.name), enc.encode(f.text)];
    // The same 26 bytes describe the file in both places.
    const about = new DataView(new ArrayBuffer(26));
    ([[0, 20], [2, 0x0800], [4, 0], [6, time], [8, date]] as const).forEach(([at, v]) => about.setUint16(at, v, true));
    about.setUint32(10, crc32(data), true); about.setUint32(14, data.length, true); about.setUint32(18, data.length, true); about.setUint16(22, name.length, true);
    const info = new Uint8Array(about.buffer);
    parts.push(Uint8Array.of(0x50, 0x4b, 3, 4), info, name, data);
    const tail = new DataView(new ArrayBuffer(14));
    tail.setUint32(10, offset, true);
    index.push(Uint8Array.of(0x50, 0x4b, 1, 2, 20, 0), info, new Uint8Array(tail.buffer), name);
    offset += 30 + name.length + data.length;
  }
  const size = index.reduce((n, p) => n + p.length, 0);
  const end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true); end.setUint16(8, files.length, true); end.setUint16(10, files.length, true); end.setUint32(12, size, true); end.setUint32(16, offset, true);
  const all = [...parts, ...index, new Uint8Array(end.buffer)];
  const out = new Uint8Array(all.reduce((n, p) => n + p.length, 0));
  let at = 0;
  for (const p of all) { out.set(p, at); at += p.length; }
  return out;
}
