// Triangle soup in XYZ triples. Producers normalise once, consumers set size in mm.
export const MAX_TRIANGLES = 120000;
export function meshIssue(mesh) {
  if (mesh == null) return "";
  if (mesh.kind !== "mesh") return "Expected an XYZ triangle mesh";
  const v = mesh.v;
  if ((!Array.isArray(v) && !ArrayBuffer.isView(v)) || !v.length || v.length % 9)
    return "Incomplete mesh · expected 9 coordinates per triangle";
  const count = v.length / 9;
  if (mesh.tri != null && mesh.tri !== count) return "Mesh triangle count mismatch · " + count + " actual";
  if (count > MAX_TRIANGLES) return "Mesh exceeds " + MAX_TRIANGLES + " triangles · " + count;
  let usable = false;
  for (let i = 0; i < v.length; i += 9) {
    for (let j = i; j < i + 9; j++)
      if (!Number.isFinite(v[j])) return "Invalid coordinate · triangle " + (i / 9 + 1);
    if (!usable) {
      const x = v[i + 3] - v[i],
        y = v[i + 4] - v[i + 1],
        z = v[i + 5] - v[i + 2];
      const u = v[i + 6] - v[i],
        w = v[i + 7] - v[i + 1],
        t = v[i + 8] - v[i + 2];
      usable = Math.hypot(y * t - z * w, z * u - x * t, x * w - y * u) > 0;
    }
  }
  return usable ? "" : "Mesh has no non-degenerate triangles";
}

export function readSTL(dataUrl) {
  const s = String(dataUrl);
  if (!s.startsWith("data:")) throw new Error("binary intake missing - update the app");
  const b64 = s.slice(s.indexOf(",") + 1);
  const bin = atob(b64);
  const u8 = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
  const CAP = MAX_TRIANGLES;
  let tris = null;
  if (u8.length >= 84) {
    const dv = new DataView(u8.buffer);
    const nT = dv.getUint32(80, true);
    if (nT > 0 && 84 + 50 * nT === u8.length) {
      if (nT > CAP)
        throw new Error(
          "STL has " + nT + " triangles - decimate below " + CAP + " (Blender: Decimate modifier) and re-export",
        );
      tris = new Array(nT * 9);
      for (let t = 0; t < nT; t++) {
        const o = 84 + t * 50 + 12;
        for (let k = 0; k < 9; k++) tris[t * 9 + k] = dv.getFloat32(o + k * 4, true);
      }
    }
  }
  if (!tris) {
    /* ASCII STL: bin already is the text */
    if (!/^\s*solid/.test(bin)) throw new Error("not an STL file (no binary header match, no 'solid' keyword)");
    const re = /vertex\s+([-+0-9.eE]+)\s+([-+0-9.eE]+)\s+([-+0-9.eE]+)/g;
    tris = [];
    let m;
    while ((m = re.exec(bin))) {
      tris.push(parseFloat(m[1]), parseFloat(m[2]), parseFloat(m[3]));
      if (tris.length > CAP * 9) throw new Error("STL exceeds " + CAP + " triangles - decimate and re-export");
    }
    if (tris.length < 9 || tris.length % 9 !== 0)
      throw new Error("ASCII STL parse failed (" + tris.length / 3 + " vertices, not a multiple of 3)");
  }
  const n = tris.length / 9;
  /* normalize: center at origin, longest dimension = 1, round for compact patches */
  let x0 = Infinity,
    y0 = Infinity,
    z0 = Infinity,
    x1 = -Infinity,
    y1 = -Infinity,
    z1 = -Infinity;
  for (let i = 0; i < tris.length; i += 3) {
    const x = tris[i],
      y = tris[i + 1],
      z = tris[i + 2];
    if (!isFinite(x) || !isFinite(y) || !isFinite(z)) throw new Error("STL contains non-finite coordinates");
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
    if (z < z0) z0 = z;
    if (z > z1) z1 = z;
  }
  const dim = Math.max(x1 - x0, y1 - y0, z1 - z0);
  if (!(dim > 0)) throw new Error("STL is degenerate (zero size)");
  const cx = (x0 + x1) / 2,
    cy = (y0 + y1) / 2,
    cz = (z0 + z1) / 2;
  const v = new Array(tris.length);
  for (let i = 0; i < tris.length; i += 3) {
    v[i] = Math.round(((tris[i] - cx) / dim) * 10000) / 10000;
    v[i + 1] = Math.round(((tris[i + 1] - cy) / dim) * 10000) / 10000;
    v[i + 2] = Math.round(((tris[i + 2] - cz) / dim) * 10000) / 10000;
  }
  const mesh = {
    kind: "mesh",
    tri: n,
    v,
    dims: [
      Math.round(((x1 - x0) / dim) * 10000) / 10000,
      Math.round(((y1 - y0) / dim) * 10000) / 10000,
      Math.round(((z1 - z0) / dim) * 10000) / 10000,
    ],
  };
  const problem = meshIssue(mesh);
  if (problem) throw new Error(problem);
  return mesh;
}
