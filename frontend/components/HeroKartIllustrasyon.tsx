export default function HeroKartIllustrasyon() {
  return (
    <svg
      viewBox="0 0 380 270"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-full max-w-[360px] h-auto"
      role="img"
      aria-label="TİD A, B ve C harf kartları illüstrasyonu"
    >
      {/* Arka Kart — C Harfi (hafif sola eğimli) */}
      <g transform="translate(26 38) rotate(-8)">
        <rect
          width="116"
          height="156"
          rx="12"
          fill="#FAF7F2"
          fillOpacity="0.14"
          stroke="#FAF7F2"
          strokeOpacity="0.35"
          strokeWidth="1.5"
        />
        <text
          x="18"
          y="36"
          fill="#FAF7F2"
          fillOpacity="0.85"
          fontSize="22"
          fontWeight="600"
          fontFamily="var(--font-bricolage), sans-serif"
        >
          C
        </text>
        <text
          x="18"
          y="52"
          fill="#FAF7F2"
          fillOpacity="0.55"
          fontSize="9"
          fontFamily="var(--font-dm-sans), sans-serif"
        >
          TEK EL
        </text>
        {/* Flat geometrik C el işareti (yay formu) */}
        <path
          d="M72 80C52 80 42 93 42 108C42 123 52 135 72 135"
          stroke="#FAF7F2"
          strokeOpacity="0.8"
          strokeWidth="8"
          strokeLinecap="round"
        />
        <circle cx="74" cy="135" r="4" fill="#E86A33" />
      </g>

      {/* Orta Kart — B Harfi (hafif sağa eğimli) */}
      <g transform="translate(216 28) rotate(8)">
        <rect
          width="116"
          height="156"
          rx="12"
          fill="#FAF7F2"
          fillOpacity="0.18"
          stroke="#FAF7F2"
          strokeOpacity="0.4"
          strokeWidth="1.5"
        />
        <text
          x="18"
          y="36"
          fill="#FAF7F2"
          fontSize="22"
          fontWeight="600"
          fontFamily="var(--font-bricolage), sans-serif"
        >
          B
        </text>
        <text
          x="18"
          y="52"
          fill="#FAF7F2"
          fillOpacity="0.65"
          fontSize="9"
          fontFamily="var(--font-dm-sans), sans-serif"
        >
          İKİ EL
        </text>
        {/* Flat geometrik TİD B işareti (iki birleşik halka) */}
        <circle
          cx="44"
          cy="108"
          r="15"
          stroke="#FAF7F2"
          strokeWidth="5"
        />
        <circle
          cx="72"
          cy="108"
          r="15"
          stroke="#FAF7F2"
          strokeWidth="5"
        />
        <circle cx="58" cy="108" r="3.5" fill="#E86A33" />
      </g>

      {/* Ön Ana Kart — A Harfi (düz / hafif vurgulu) */}
      <g transform="translate(116 48) rotate(-2)">
        <rect
          width="138"
          height="180"
          rx="12"
          fill="#FAF7F2"
          stroke="#E4DFD4"
          strokeWidth="1.5"
        />
        <rect x="16" y="16" width="38" height="22" rx="6" fill="#FBECE4" />
        <text
          x="35"
          y="31"
          textAnchor="middle"
          fill="#E86A33"
          fontSize="11"
          fontWeight="600"
          fontFamily="var(--font-dm-sans), sans-serif"
        >
          +25 XP
        </text>
        <text
          x="114"
          y="36"
          textAnchor="end"
          fill="#134E4A"
          fontSize="28"
          fontWeight="700"
          fontFamily="var(--font-bricolage), sans-serif"
        >
          A
        </text>

        {/* Flat geometrik TİD A işareti (iki işaret parmağı çatı + yatay çizgi) */}
        <path
          d="M42 132L69 78L96 132"
          stroke="#134E4A"
          strokeWidth="8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M52 112H86"
          stroke="#E86A33"
          strokeWidth="7"
          strokeLinecap="round"
        />

        <line x1="16" y1="150" x2="122" y2="150" stroke="#E4DFD4" strokeWidth="1" />
        <text
          x="16"
          y="167"
          fill="#586963"
          fontSize="10"
          fontWeight="500"
          fontFamily="var(--font-dm-sans), sans-serif"
        >
          TİD · İki El
        </text>
      </g>
    </svg>
  );
}
