type ArtProps = { className?: string; variant?: "home" | "detail" };

export function KeyboardNinjasArt({ className = "", variant = "home" }: ArtProps) {
  const keys = [
    ["Q", "W", "E", "R"],
    ["A", "S", "D", "F"],
    ["Z", "X", "C", "V"],
  ];

  return (
    <div className={`event-art event-art--keyboard event-art--${variant} ${className}`} data-art="keyboard-ninjas" aria-hidden="true">
      <svg viewBox="0 0 640 480" aria-hidden="true" focusable="false">
        <g className="art-keyfield" fill="none" stroke="currentColor" strokeOpacity="0.35">
          {keys.flatMap((row, rowIndex) =>
            row.map((key, columnIndex) => (
              <g key={key}>
                <rect x={72 + columnIndex * 128} y={112 + rowIndex * 104} width="104" height="80" rx="12" />
                <text x={124 + columnIndex * 128} y={162 + rowIndex * 104} fill="currentColor" stroke="none" textAnchor="middle" fontSize="28" fontFamily="monospace">
                  {key}
                </text>
              </g>
            )),
          )}
        </g>
        <g className="art-key-trail" fill="currentColor" fontFamily="monospace" fontSize="20">
          <text x="72" y="448">WPM 084</text>
          <text x="268" y="448">ACC 97%</text>
          <text x="472" y="448">ERR 02</text>
        </g>
        <path className="art-key-streak" d="M96 96L544 384" stroke="currentColor" strokeWidth="2" strokeDasharray="8 18" />
      </svg>
      <span className="art-chip art-chip--keyboard">KEY 04</span>
      <span className="art-chip art-chip--keyboard art-chip--late">STREAK 12</span>
    </div>
  );
}
