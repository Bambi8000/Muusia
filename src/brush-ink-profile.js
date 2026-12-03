export const BRUSH_PROFILE_APP = 'muusia-brush-ink-profile';
const finite = Number.isFinite;
export function normalizeBrushProfile(raw) {
  try {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) throw Error('Choose a brush calibration profile.');
    if (typeof raw.name !== 'string' || !raw.name.trim() || raw.name.length > 120) throw Error('Profile name needs 1–120 characters.');
    if (!Array.isArray(raw.samples) || raw.samples.length < 2 || raw.samples.length > 500) throw Error('Use 2–500 distance samples.');
    let previous = -1;
    const samples = raw.samples.map((s, i) => {
      if (!s || ![s.distance, s.density, s.coverage, s.width].every(finite)) throw Error('Each row needs distance mm, darkness 0–1, coverage 0–1 and width mm.');
      if (s.distance <= previous || s.distance > 10000 || (i === 0 && s.distance !== 0)) throw Error('Distance must start at zero and increase strictly, up to 10000 mm.');
      if (s.density < 0 || s.density > 1 || s.coverage < 0 || s.coverage > 1 || s.width <= 0 || s.width > 100) throw Error('Invalid density, coverage or brush width.');
      previous = s.distance;
      return { distance: s.distance, density: s.density, coverage: s.coverage, width: s.width };
    });
    const metadata = {};
    for (const key of ['brushId','brushType','brushMaterial','orientation','ink','loadingMethod','surface','date','notes']) {
      if (raw.metadata?.[key] != null && typeof raw.metadata[key] !== 'string') throw Error('Calibration metadata must be text.');
      metadata[key] = (raw.metadata?.[key] || '').slice(0, 4000);
    }
    const conditions = {};
    for (const key of ['brushWidth','velocity','depth','inkDepth','inkDwell','inkRepetitions']) {
      const v = raw.conditions?.[key];
      if (!finite(v) || v < 0 || v > 100000) throw Error('Record brush width, velocity, depth and ink loading conditions.');
      conditions[key] = v;
    }
    if (!(conditions.brushWidth > 0 && conditions.velocity > 0) || !Number.isInteger(conditions.inkRepetitions) || conditions.inkRepetitions < 1) throw Error('Calibration width, speed and loading count must be positive.');
    return { profile: { name: raw.name.trim(), samples, conditions, metadata } };
  } catch (e) { return { error: e.message }; }
}
export function readBrushProfile(text) {
  try {
    if (typeof text !== 'string' || text.length > 500000) throw Error('Profile file is too large.');
    const data = JSON.parse(text);
    if (data.app !== BRUSH_PROFILE_APP || data.version !== 1 || data.distanceUnit !== 'mm') throw Error('Expected a Muusia Brush profile with distance in mm. Stamp-count profiles are not compatible.');
    return normalizeBrushProfile(data.profile);
  } catch (e) { return { error: e.message }; }
}
export function writeBrushProfile(raw) {
  const { profile, error } = normalizeBrushProfile(raw);
  if (error) throw Error(error);
  return JSON.stringify({ app: BRUSH_PROFILE_APP, version: 1, distanceUnit: 'mm', profile }, null, 2);
}
export function sampleBrushCurve(samples, distance) {
  if (distance <= 0) return { ...samples[0] };
  const last = samples.at(-1);
  if (distance >= last.distance) return { ...last, distance };
  const i = samples.findIndex(s => s.distance >= distance), a = samples[i - 1], b = samples[i];
  const t = (distance - a.distance) / (b.distance - a.distance);
  return Object.fromEntries(['distance','density','coverage','width'].map(k => [k, a[k] + t * (b[k] - a[k])]));
}
export function simulatedBrushCurve(length, width) {
  return Array.from({ length: 41 }, (_, i) => {
    const t = i / 40;
    return { distance: t * length, density: (1 - t) ** 1.4, coverage: 1 - t ** 3, width };
  });
}
// First matching physical distance; measured curves are never sorted by tone.
export function brushConditionDistance(samples, target) {
  let best = { distance: 0, error: Infinity };
  for (let i = 0; i < samples.length - 1; i++) {
    const a = samples[i], b = samples[i + 1], span = b.density - a.density;
    const t = span ? Math.max(0, Math.min(1, (target - a.density) / span)) : 0;
    const error = Math.abs(a.density + t * span - target), distance = a.distance + t * (b.distance - a.distance);
    if (error < best.error - 1e-10 || (Math.abs(error - best.error) < 1e-10 && distance < best.distance)) best = { distance, error };
  }
  return best.distance;
}
