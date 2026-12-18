export function Stat({ label, value, sub }: { label: string; value: React.ReactNode; sub?: React.ReactNode }) {
  return (
    <div className="glass p-5">
      <p className="text-xs uppercase tracking-wider text-subtle">{label}</p>
      <p className="mt-2 font-display text-2xl font-semibold">{value}</p>
      {sub && <p className="mt-1 text-xs text-muted">{sub}</p>}
    </div>
  );
}

/** Balkendiagramm als SVG (keine Inline-Styles nötig) */
export function Bars({ data, label }: { data: { key: string; value: number; title: string }[]; label: string }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  const w = 100 / Math.max(1, data.length);
  return (
    <svg viewBox="0 0 100 40" preserveAspectRatio="none" className="h-40 w-full" role="img" aria-label={label}>
      <defs>
        <linearGradient id="bar" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#8657ff" />
          <stop offset="1" stopColor="#e76bce" />
        </linearGradient>
      </defs>
      {data.map((d, i) => {
        const h = (d.value / max) * 38;
        return (
          <rect key={d.key} x={i * w + w * 0.15} y={40 - h} width={w * 0.7} height={Math.max(h, 0.3)} rx={0.6} fill={d.value ? "url(#bar)" : "rgb(255 255 255 / 0.08)"}>
            <title>{d.title}</title>
          </rect>
        );
      })}
    </svg>
  );
}

export function pct(n: number) {
  return `${(n * 100).toLocaleString("de-DE", { maximumFractionDigits: 1 })} %`;
}

export function usd(micros: number) {
  return `${(micros / 1_000_000).toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 4 })} $`;
}
