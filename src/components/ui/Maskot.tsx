// "Kubi" — maskot Geokubal: kubus penyihir bertopi runcing. Hanya untuk layar non-belajar
// (beranda, perkenalan, progres, profil) agar tidak menambah beban extraneous saat belajar.

export type Ekspresi = 'biasa' | 'senang' | 'bangga';

interface Props {
  ukuran?: number;
  className?: string;
  judul?: string;
  /** senang = mulut terbuka; bangga = mulut terbuka + kilau bintang (untuk perayaan) */
  ekspresi?: Ekspresi;
  /** bergoyang pelan (hanya zona main; otomatis mati bila "kurangi gerakan") */
  goyang?: boolean;
}

export default function Maskot({ ukuran = 120, className, judul = 'Kubi, penyihir kubus maskot Geokubal', ekspresi = 'biasa', goyang = false }: Props) {
  return (
    <svg
      className={`maskot ${goyang ? 'maskot-goyang' : ''} ${className ?? ''}`}
      width={ukuran}
      height={ukuran}
      viewBox="0 0 200 200"
      role="img"
      aria-label={judul}
    >
      <g transform="translate(20 38) scale(0.8)">
      {/* badan kubus */}
      <polygon points="100,22 172,58 100,94 28,58" fill="var(--maskot-atas)" />
      <polygon points="28,58 100,94 100,180 28,144" fill="var(--maskot-depan)" />
      <polygon points="172,58 100,94 100,180 172,144" fill="var(--maskot-samping)" />
      <g fill="none" stroke="var(--garis-tebal)" strokeWidth="6" strokeLinejoin="round">
        <polygon points="100,22 172,58 172,144 100,180 28,144 28,58" />
        <polyline points="28,58 100,94 172,58" />
        <line x1="100" y1="94" x2="100" y2="180" />
      </g>
      {/* mata di sisi depan */}
      <Mata cx={52} cy={112} />
      <Mata cx={80} cy={124} />
      {/* mulut */}
      {ekspresi === 'biasa' ? (
        <path d="M58 146 q9 9 18 4" fill="none" stroke="var(--garis-tebal)" strokeWidth="5" strokeLinecap="round" />
      ) : (
        <path d="M55 143 q12 2 24 6 q-4 14 -14 11 q-9 -3 -10 -17z" fill="#7a1f12" stroke="var(--garis-tebal)" strokeWidth="4" strokeLinejoin="round" />
      )}
      </g>
      <TopiPenyihir />
      {ekspresi === 'bangga' && (
        <g strokeLinejoin="round">
          {/* tongkat sihir + kilau bintang */}
          <line x1="150" y1="170" x2="184" y2="112" stroke="#5a3a1e" strokeWidth="7" strokeLinecap="round" />
          <line x1="178" y1="122" x2="184" y2="112" stroke="#fff6dc" strokeWidth="7" strokeLinecap="round" />
          <g fill="#f2c75c" stroke="var(--garis-tebal)" strokeWidth="3">
            <path d="M186 84 l5 11 12 2 -9 8 2 12 -10 -6 -10 6 2 -12 -9 -8 12 -2z" />
            <path d="M18 70 l3 7 8 1 -6 5 2 8 -7 -4 -7 4 2 -8 -6 -5 8 -1z" />
          </g>
        </g>
      )}
    </svg>
  );
}

/** Topi runcing ungu tua dengan pita & bintang emas — desain asli Geokubal. */
function TopiPenyihir() {
  return (
    <g stroke="var(--garis-tebal)" strokeWidth="5" strokeLinejoin="round">
      <path d="M58 64 C70 50 80 26 96 8 C104 0 118 2 126 10 C114 12 108 22 112 36 C116 48 130 58 142 64 Z" fill="var(--topi)" />
      <path d="M66 58 C88 50 116 50 136 58 L140 66 C116 58 88 58 62 66 Z" fill="#e0b84a" strokeWidth="3.5" />
      <ellipse cx="100" cy="67" rx="58" ry="13" fill="var(--topi)" />
      <path d="M104 30 l3 6 7 1 -5 4 1 7 -6 -3 -6 3 1 -7 -5 -4 7 -1z" fill="#f2c75c" strokeWidth="2" />
      <circle cx="88" cy="44" r="3" fill="#f2c75c" strokeWidth="1.5" />
    </g>
  );
}

function Mata({ cx, cy }: { cx: number; cy: number }) {
  return (
    <g>
      <line x1={cx - 6} y1={cy - 17} x2={cx - 8} y2={cy - 23} stroke="var(--garis-tebal)" strokeWidth="3" strokeLinecap="round" />
      <line x1={cx} y1={cy - 18} x2={cx} y2={cy - 25} stroke="var(--garis-tebal)" strokeWidth="3" strokeLinecap="round" />
      <line x1={cx + 6} y1={cy - 17} x2={cx + 8} y2={cy - 23} stroke="var(--garis-tebal)" strokeWidth="3" strokeLinecap="round" />
      <circle cx={cx} cy={cy} r="13" fill="#fff" stroke="var(--garis-tebal)" strokeWidth="4" />
      <circle cx={cx + 2} cy={cy + 1} r="7" fill="#1f1a17" />
      <circle cx={cx + 4} cy={cy - 2} r="2.2" fill="#fff" />
    </g>
  );
}

/** Sepasang mata kecil yang "mengintip" dari atas ubin menu di beranda. */
export function MataIntip() {
  return (
    <svg className="mata-intip" width="56" height="26" viewBox="0 0 56 26" aria-hidden>
      {[16, 40].map((cx) => (
        <g key={cx}>
          <circle cx={cx} cy="14" r="10" fill="#fff" stroke="#1f1a17" strokeWidth="3" />
          <circle cx={cx + 1.5} cy="15" r="5" fill="#1f1a17" />
          <circle cx={cx + 3} cy="12.5" r="1.6" fill="#fff" />
        </g>
      ))}
    </svg>
  );
}
