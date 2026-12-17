// A drawn nib on page one and a four-by-four bitmap on page two. All stream
// data is ASCII so the cross-reference offsets are also byte offsets.
export function samplePdf() {
  const streams = [
    "0 0 0 RG 2 w 120 18 m 60 98 l 80 152 l 160 152 l 180 98 l h S\n"+
    "80 135 80 17 re S 120 18 m 120 76 l S 112 76 16 16 re S\n",
    "q 140 0 0 140 50 20 cm /Tile Do Q\n",
  ];
  const image = "00FFFF00FF0000FFFF0000FF00FFFF00>\n";
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R 4 0 R] /Count 2 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 240 180] /Contents 5 0 R /Resources << >> >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 240 180] /Contents 6 0 R /Resources << /XObject << /Tile 7 0 R >> >> >> >>",
    ...streams.map(s => `<< /Length ${s.length} >>\nstream\n${s}endstream`),
    `<< /Type /XObject /Subtype /Image /Width 4 /Height 4 /ColorSpace /DeviceGray /BitsPerComponent 8 /Filter /ASCIIHexDecode /Length ${image.length} >>\nstream\n${image}endstream`,
  ];
  let out = "%PDF-1.4\n";
  const offsets = [0];
  for (let i = 0; i < objects.length; i++) {
    offsets.push(out.length);
    out += `${i + 1} 0 obj\n${objects[i]}\nendobj\n`;
  }
  const start = out.length;
  out += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (const offset of offsets.slice(1)) out += `${String(offset).padStart(10, "0")} 00000 n \n`;
  out += `trailer\n<< /Root 1 0 R /Size ${objects.length + 1} >>\nstartxref\n${start}\n%%EOF\n`;
  return new TextEncoder().encode(out);
}

