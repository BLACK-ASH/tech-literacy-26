type ArtProps = { className?: string; variant?: "home" | "detail" };

export function QuizArenaArt({ className = "", variant = "home" }: ArtProps) {
  return (
    <div className={`event-art event-art--quiz event-art--${variant} ${className}`} data-art="tech-quiz-arena" aria-hidden="true">
      <svg viewBox="0 0 640 480" aria-hidden="true" focusable="false">
        <g className="art-signals" stroke="currentColor" fill="none" strokeOpacity="0.35">
          {Array.from({ length: 12 }, (_, index) => (
            <path key={index} d={`M320 240L${60 + index * 48} ${index % 2 ? 40 : 440}`} />
          ))}
        </g>
        <circle className="art-pulse" cx="320" cy="240" r="64" fill="none" stroke="currentColor" strokeWidth="2" />
        <circle className="art-pulse art-pulse--late" cx="320" cy="240" r="112" fill="none" stroke="currentColor" strokeOpacity="0.35" />
        <g className="art-question" fill="currentColor" fontFamily="monospace" fontWeight="700">
          <text x="320" y="232" fontSize="112" textAnchor="middle">?</text>
          <text x="320" y="292" fontSize="18" textAnchor="middle" opacity="0.65">A · B · C · D</text>
        </g>
        <g className="art-clock" fill="none" stroke="currentColor" strokeWidth="3">
          <circle cx="320" cy="240" r="154" strokeOpacity="0.25" />
          <path d="M320 240V118" />
        </g>
      </svg>
      <span className="art-chip art-chip--quiz">30:00</span>
      <span className="art-chip art-chip--quiz art-chip--late">LOCKED</span>
    </div>
  );
}
