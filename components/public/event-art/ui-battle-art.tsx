type ArtProps = { className?: string; variant?: "home" | "detail" };

export function UiBattleArt({ className = "", variant = "home" }: ArtProps) {
  return (
    <div className={`event-art event-art--ui event-art--${variant} ${className}`} data-art="ui-battle" aria-hidden="true">
      <svg viewBox="0 0 640 480" aria-hidden="true" focusable="false">
        <g className="art-canvas" fill="none" stroke="currentColor" strokeOpacity="0.3">
          <rect x="72" y="72" width="496" height="336" rx="4" />
          <path d="M72 128h496M240 128v280" />
          <rect x="96" y="152" width="120" height="80" rx="8" />
          <rect x="264" y="152" width="280" height="40" rx="6" />
          <rect x="264" y="208" width="180" height="16" rx="4" />
          <rect x="264" y="236" width="230" height="16" rx="4" />
          <rect x="264" y="272" width="88" height="88" rx="10" />
          <rect x="368" y="272" width="88" height="88" rx="10" />
          <rect x="472" y="272" width="72" height="88" rx="10" />
        </g>
        <g className="art-handles" fill="currentColor">
          <circle cx="72" cy="72" r="7" />
          <circle cx="568" cy="72" r="7" />
          <circle cx="72" cy="408" r="7" />
          <circle cx="568" cy="408" r="7" />
        </g>
        <path className="art-align" d="M72 408H568" stroke="currentColor" strokeWidth="2" strokeDasharray="6 10" />
      </svg>
      <span className="art-chip art-chip--ui">BRIEF 01</span>
      <span className="art-chip art-chip--ui art-chip--late">REVIEW</span>
    </div>
  );
}
