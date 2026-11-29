type ArtProps = { className?: string; variant?: "home" | "detail" };

export function LackathonArt({ className = "", variant = "home" }: ArtProps) {
  return (
    <div className={`event-art event-art--lackathon event-art--${variant} ${className}`} data-art="lackathon" aria-hidden="true">
      <svg viewBox="0 0 640 480" aria-hidden="true" focusable="false">
        <defs>
          <pattern id="blueprint-grid" width="32" height="32" patternUnits="userSpaceOnUse">
            <path d="M32 0H0V32" fill="none" stroke="currentColor" strokeOpacity="0.16" />
          </pattern>
        </defs>
        <rect x="56" y="56" width="528" height="368" fill="url(#blueprint-grid)" stroke="currentColor" strokeOpacity="0.2" />
        <g className="art-blueprint" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M128 344L224 248L320 296L416 176L512 224" />
          <circle cx="128" cy="344" r="10" />
          <circle cx="224" cy="248" r="10" />
          <circle cx="320" cy="296" r="10" />
          <circle cx="416" cy="176" r="10" />
          <circle cx="512" cy="224" r="10" />
          <path d="M128 368h384M128 360v16M512 360v16" strokeOpacity="0.5" />
          <path d="M96 112h160v80H96zM304 104h208v112H304z" strokeDasharray="7 9" strokeOpacity="0.55" />
        </g>
        <g className="art-build" fill="currentColor" fontFamily="monospace" fontSize="16">
          <text x="96" y="160">PROBLEM</text>
          <text x="304" y="152">PROTOTYPE</text>
          <text x="128" y="408">DAY 01</text>
          <text x="448" y="408">30 MIN</text>
        </g>
      </svg>
      <span className="art-chip art-chip--lackathon">BUILD</span>
      <span className="art-chip art-chip--lackathon art-chip--late">PRESENT</span>
    </div>
  );
}
