export default function CcLogo({ size = 160 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 160 160"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Swingin' with CC logo"
    >
      <defs>
        <filter id="glow">
          <feGaussianBlur stdDeviation="3" result="blur" />
          <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
        <filter id="shadow">
          <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor="#000" floodOpacity="0.6" />
        </filter>
        {/* Arc paths for text */}
        <path id="topArc"    d="M 18 80 A 62 62 0 0 1 142 80" fill="none" />
        <path id="bottomArc" d="M 22 84 A 58 58 0 0 0 138 84" fill="none" />
      </defs>

      {/* Outer blue ring */}
      <circle cx="80" cy="80" r="78" fill="#0E3386" />
      <circle cx="80" cy="80" r="78" fill="none" stroke="#fff" strokeWidth="3" />

      {/* Red inner disc */}
      <circle cx="80" cy="80" r="62" fill="#CC3433" />
      <circle cx="80" cy="80" r="62" fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="1.5" />

      {/* Baseball stitching lines */}
      <path d="M28 58 Q18 80 28 102" fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth="2" strokeLinecap="round" />
      <path d="M33 61 Q23 80 33 99"  fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth="2" strokeLinecap="round" />
      <path d="M132 58 Q142 80 132 102" fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth="2" strokeLinecap="round" />
      <path d="M127 61 Q137 80 127 99" fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth="2" strokeLinecap="round" />

      {/* "CC" centerpiece */}
      <text
        x="80" y="98"
        fontFamily="Georgia, 'Times New Roman', serif"
        fontSize="62"
        fontWeight="bold"
        fill="#FFFFFF"
        textAnchor="middle"
        letterSpacing="-3"
        filter="url(#shadow)"
      >
        CC
      </text>

      {/* Top arc text: SWINGIN' WITH */}
      <text
        fontSize="10"
        fontFamily="Arial, Helvetica, sans-serif"
        fontWeight="bold"
        fill="#FFFFFF"
        letterSpacing="2"
      >
        <textPath href="#topArc" startOffset="50%" textAnchor="middle">
          SWINGIN&apos; WITH
        </textPath>
      </text>

      {/* Bottom arc text: CHICAGO BASEBALL */}
      <text
        fontSize="9"
        fontFamily="Arial, Helvetica, sans-serif"
        fill="rgba(255,255,255,0.7)"
        letterSpacing="1.5"
      >
        <textPath href="#bottomArc" startOffset="50%" textAnchor="middle">
          CHICAGO BASEBALL
        </textPath>
      </text>
    </svg>
  );
}
