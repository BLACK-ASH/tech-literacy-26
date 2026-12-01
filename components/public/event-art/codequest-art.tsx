type ArtProps = { className?: string; variant?: "home" | "detail" };

export function CodequestArt({ className = "", variant = "home" }: ArtProps) {
  return (
    <div className={`event-art event-art--codequest event-art--${variant} ${className}`} data-art="codequest" aria-hidden="true">
      <svg viewBox="0 0 640 480" aria-hidden="true" focusable="false">
        <rect className="art-grid" x="56" y="56" width="528" height="368" />
        <g className="art-line">
          <rect x="88" y="112" width="136" height="104" rx="8" />
          <rect x="252" y="112" width="136" height="104" rx="8" />
          <rect x="416" y="112" width="136" height="104" rx="8" />
          <path d="M224 164h28M388 164h28M480 216v56M480 272H160" strokeDasharray="8 10" />
          <path d="M160 272v56M160 328h320" />
          <rect x="232" y="288" width="176" height="80" rx="8" />
        </g>
        <g className="art-fill">
          <rect x="88" y="112" width="136" height="104" rx="8" />
          <rect x="232" y="288" width="176" height="80" rx="8" />
          <circle cx="480" cy="272" r="12" />
        </g>
        <g className="art-text">
          <text x="108" y="158">CLUE 01</text>
          <text x="272" y="158">CLUE 02</text>
          <text x="436" y="158">DECODE</text>
          <text x="256" y="336">PASS THE RELAY</text>
        </g>
      </svg>
      <span className="art-chip art-chip--codequest">FIND</span>
      <span className="art-chip art-chip--codequest art-chip--late">SOLVE</span>
    </div>
  );
}
