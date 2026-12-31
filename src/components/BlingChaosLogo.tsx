interface BlingChaosLogoProps {
  className?: string;
}

/**
 * Vector reconstruction of Bling Chaos's infinity loop mark in currentColor
 * so the header uses ink (#3F2327) and the transition screen uses white.
 */
export function BlingChaosLogo({ className }: BlingChaosLogoProps) {
  return (
    <svg
      viewBox="70 72 900 264"
      fill="currentColor"
      role="img"
      aria-label="Bling Chaos"
      className={className}
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Top-left to bottom-right tapered infinity stroke */}
      <path d="M155 119 C220 79 332 75 418 126 C461 151 495 178 525 205 C566 242 626 289 710 309 C777 325 838 313 882 287 C836 322 768 334 696 319 C608 300 546 252 504 212 C474 184 441 159 404 138 C320 90 218 90 155 119 Z" />
      {/* Bottom-left to top-right tapered infinity stroke */}
      <path d="M155 287 C218 316 320 316 404 268 C441 247 474 222 504 194 C546 154 608 106 696 87 C768 72 836 84 882 119 C838 93 777 81 710 97 C626 117 566 164 525 201 C495 228 461 255 418 280 C332 331 220 327 155 287 Z" />
      {/* Left four-point sparkle */}
      <path d="M101 122 Q104 140 121 143 Q104 146 101 164 Q98 146 81 143 Q98 140 101 122 Z" />
      {/* Right four-point sparkle */}
      <path d="M942 219 Q945 236 961 239 Q945 242 942 259 Q939 242 923 239 Q939 236 942 219 Z" />
      {/* Exact loop-aligned wordmark without trailing letter-spacing drift */}
      <text
        x="150"
        y="226"
        textLength="246"
        lengthAdjust="spacing"
        fontFamily="var(--font-lato), sans-serif"
        fontSize="68"
        fontWeight="500"
      >
        BLING
      </text>
      <text
        x="616"
        y="226"
        textLength="272"
        lengthAdjust="spacing"
        fontFamily="var(--font-lato), sans-serif"
        fontSize="68"
        fontWeight="500"
      >
        CHAOS
      </text>
    </svg>
  );
}
