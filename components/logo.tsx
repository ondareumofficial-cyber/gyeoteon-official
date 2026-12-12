type LogoMarkProps = {
  size?: number;
  /** Tile behind the mark. Use ivory when the logo sits on forest green. */
  tone?: "forest" | "ivory";
  title?: string;
};

/**
 * A sheltering roof over two nestled curves, with a gold light where they meet.
 * Shapes stay thick so the mark stays clear as a favicon.
 */
export function LogoMark({ size = 48, tone = "forest", title }: LogoMarkProps) {
  const tile = tone === "forest" ? "#14532D" : "#FAF8F5";
  const shape = tone === "forest" ? "#FAF8F5" : "#14532D";
  const labelled = Boolean(title);

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      role={labelled ? "img" : undefined}
      aria-hidden={labelled ? undefined : true}
      aria-label={title}
    >
      <rect width="64" height="64" rx="16" fill={tile} />
      <path fill={shape} d="M8 31.5C18 12 46 12 56 31.5L49.5 34.2C42 20.5 22 20.5 14.5 34.2Z" />
      <path
        d="M18 52C14 40 22 34 31 38"
        stroke={shape}
        strokeWidth="7.2"
        strokeLinecap="round"
      />
      <path
        d="M46 52C50 40 42 34 33 38"
        stroke={shape}
        strokeWidth="7.2"
        strokeLinecap="round"
      />
      <circle cx="32" cy="40.5" r="3.8" fill="#D97706" />
    </svg>
  );
}

type LogoLockupProps = {
  tone?: "forest" | "ivory";
  size?: number;
  className?: string;
};

export function LogoLockup({ tone = "forest", size = 48, className = "" }: LogoLockupProps) {
  const onDark = tone === "ivory" ? "on-dark" : "";
  return (
    <span className={`logo-lockup ${onDark} ${className}`.trim()}>
      <LogoMark size={size} tone={tone} />
      <span className="logo-words">
        <span className="logo-name">곁에온</span>
        <span className="logo-en">GYEOTEON</span>
      </span>
    </span>
  );
}
