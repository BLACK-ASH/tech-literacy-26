type ArtProps = { className?: string; variant?: "home" | "detail" };

export function CodeRushArt({ className = "", variant = "home" }: ArtProps) {
  return (
    <div className={`event-art event-art--code event-art--${variant} ${className}`} data-art="code-rush" aria-hidden="true">
      <svg viewBox="0 0 640 480" aria-hidden="true" focusable="false">
        <defs>
          <linearGradient id="code-sweep" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="currentColor" stopOpacity="0" />
            <stop offset="0.5" stopColor="currentColor" stopOpacity="0.7" />
            <stop offset="1" stopColor="currentColor" stopOpacity="0" />
          </linearGradient>
        </defs>
        <g className="art-grid" stroke="currentColor" strokeOpacity="0.14">
          {Array.from({ length: 9 }, (_, index) => (
            <path key={`v${index}`} d={`M${index * 80} 0V480`} />
          ))}
          {Array.from({ length: 7 }, (_, index) => (
            <path key={`h${index}`} d={`M0 ${index * 80}H640`} />
          ))}
        </g>
        <g className="art-terminal" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M64 112h512v256H64z" strokeOpacity="0.5" />
          <path d="M64 152h512" strokeOpacity="0.35" />
          <circle cx="88" cy="132" r="5" fill="currentColor" stroke="none" />
          <circle cx="108" cy="132" r="5" fill="currentColor" stroke="none" opacity="0.4" />
          <circle cx="128" cy="132" r="5" fill="currentColor" stroke="none" opacity="0.2" />
        </g>
        <g className="art-code-fragments" fill="currentColor" fontFamily="monospace" fontSize="18" opacity="0.72">
          <text x="88" y="196">while (true) &#123;</text>
          <text x="112" y="226">solve(next());</text>
          <text x="88" y="256">&#125;</text>
          <text x="88" y="306">01 : 04 : 12 : 08</text>
        </g>
        <path className="art-sweep" d="M64 240H576" stroke="url(#code-sweep)" strokeWidth="3" />
      </svg>
      <span className="art-chip art-chip--code">RUN</span>
      <span className="art-chip art-chip--code art-chip--late">SUBMIT</span>
    </div>
  );
}
