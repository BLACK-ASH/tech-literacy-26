type ArtProps = { className?: string; variant?: "home" | "detail" };

export function BugHuntArt({ className = "", variant = "home" }: ArtProps) {
  return (
    <div className={`event-art event-art--bug event-art--${variant} ${className}`} data-art="bug-hunt" aria-hidden="true">
      <svg viewBox="0 0 640 480" aria-hidden="true" focusable="false">
        <g className="art-board" fill="none" stroke="currentColor" strokeOpacity="0.3">
          <path d="M70 90h500v300H70z" />
          <path d="M70 190h500M70 290h500M230 90v300M410 90v300" strokeDasharray="4 8" />
        </g>
        <g className="art-fragments" fill="currentColor">
          <rect x="96" y="118" width="96" height="10" opacity="0.6" />
          <rect x="96" y="140" width="150" height="10" opacity="0.3" />
          <rect x="252" y="216" width="124" height="10" opacity="0.55" />
          <rect x="430" y="318" width="104" height="10" opacity="0.35" />
        </g>
        <g className="art-scanner" stroke="currentColor" fill="none">
          <circle cx="320" cy="240" r="118" strokeOpacity="0.22" />
          <circle cx="320" cy="240" r="74" strokeOpacity="0.45" strokeDasharray="10 14" />
          <path d="M320 240L438 164" strokeWidth="3" />
          <circle cx="320" cy="240" r="8" fill="currentColor" stroke="none" />
        </g>
        <g className="art-target" fill="currentColor" opacity="0.9">
          <path d="M296 214h48v6h-48zM296 260h48v6h-48z" />
          <path d="M312 198h6v48h-6zM322 198h6v48h-6z" />
        </g>
      </svg>
      <span className="art-chip art-chip--bug">TRACE</span>
      <span className="art-chip art-chip--bug art-chip--late">PATCH</span>
    </div>
  );
}
