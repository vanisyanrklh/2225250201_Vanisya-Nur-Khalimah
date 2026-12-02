/** Cincin progres melingkar (mis. 30% progres di beranda). */
export default function Cincin({ persen, ukuran = 64 }: { persen: number; ukuran?: number }) {
  const r = 26;
  const keliling = 2 * Math.PI * r;
  return (
    <svg width={ukuran} height={ukuran} viewBox="0 0 64 64" className="cincin" role="img" aria-label={`${persen}% selesai`}>
      <circle cx="32" cy="32" r={r} fill="none" stroke="var(--garis)" strokeWidth="7" />
      <circle
        cx="32" cy="32" r={r} fill="none" stroke="var(--coral)" strokeWidth="7" strokeLinecap="round"
        strokeDasharray={keliling} strokeDashoffset={keliling * (1 - persen / 100)}
        transform="rotate(-90 32 32)"
      />
      <text x="32" y="37" textAnchor="middle" fontSize="15" fontWeight="700" fill="var(--text)">{persen}%</text>
    </svg>
  );
}
