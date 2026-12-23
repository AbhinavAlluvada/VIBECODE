const SUP: Record<string, string> = {
  "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴",
  "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹", "-": "⁻",
};

export function sup(n: number): string {
  return String(n)
    .split("")
    .map((c) => SUP[c] ?? c)
    .join("");
}

/** "4.3 × 10⁶" style scientific notation. */
export function sci(x: number, digits = 1): string {
  if (!isFinite(x) || x === 0) return "0";
  const exp = Math.floor(Math.log10(Math.abs(x)));
  const mant = x / Math.pow(10, exp);
  if (exp >= -2 && exp <= 4) {
    return x.toLocaleString("en-US", { maximumFractionDigits: 3 });
  }
  return `${mant.toFixed(digits)} × 10${sup(exp)}`;
}

const SUN_RADIUS_KM = 695_700;
const AU_KM = 149_597_870.7;

/** Schwarzschild radius in km for a given mass in solar masses. */
export function schwarzschildKm(massSolar: number): number {
  return 2.9532500771 * massSolar;
}

/** Human-readable length, given in kilometres. */
export function fmtLength(km: number): string {
  const abs = Math.abs(km);
  if (abs < 1e-3) return `${(km * 1e6).toFixed(2)} m`;
  if (abs < 1) return `${(km * 1000).toFixed(1)} m`;
  if (abs < 1e6) {
    return `${km.toLocaleString("en-US", { maximumFractionDigits: 1 })} km`;
  }
  if (abs < 0.1 * AU_KM) return `${(km / 1e6).toFixed(2)} × 10⁶ km`;
  const au = km / AU_KM;
  if (au < 1000) return `${au.toFixed(2)} AU`;
  const rsun = km / SUN_RADIUS_KM;
  return `${rsun.toFixed(2)} R☉`;
}

export function fmtMass(massSolar: number): string {
  if (massSolar < 1e-4) return `${(massSolar * 333_000).toFixed(1)} M⊕`;
  if (massSolar < 1000) {
    return `${massSolar.toLocaleString("en-US", { maximumFractionDigits: 2 })} M☉`;
  }
  return `${sci(massSolar, 1)} M☉`;
}

/** Hawking temperature in kelvin for a solar-mass black hole: 6.169e-8 K. */
export function hawkingTemp(massSolar: number): number {
  return 6.169e-8 / Math.max(massSolar, 1e-12);
}

export function fmtTemp(k: number): string {
  if (k >= 1e9) return `${(k / 1e9).toPrecision(3)} × 10⁹ K`;
  if (k >= 1) return `${k.toPrecision(3)} K`;
  if (k >= 1e-3) return `${(k * 1000).toPrecision(3)} mK`;
  return `${sci(k, 2)} K`;
}

/** Logarithmic slider helpers: t (0..1) <-> value. */
export function logScale(t: number, min: number, max: number): number {
  return Math.pow(10, Math.log10(min) + t * (Math.log10(max) - Math.log10(min)));
}

export function logInverse(value: number, min: number, max: number): number {
  return (
    (Math.log10(value) - Math.log10(min)) /
    (Math.log10(max) - Math.log10(min))
  );
}
