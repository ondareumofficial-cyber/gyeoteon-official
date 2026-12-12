type LogoMarkProps = {
  size?: number;
  /** Tile behind the mark. Use ivory when the logo sits on forest green. */
  tone?: "forest" | "ivory";
  title?: string;
};

/**
 * ㄱ and ㅇ from 곁. The gold ㄱ wraps the ivory ㅇ, like two hands meeting.
 * Strokes stay thick so the mark stays readable at favicon size.
 */
export function LogoMark({ size = 48, tone = "forest", title }: LogoMarkProps) {
  const tile = tone === "forest" ? "#14532D" : "#FAF8F5";
  const ring = tone === "forest" ? "#FAF8F5" : "#14532D";
  const arm = "#D97706";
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
      <circle cx="26" cy="38" r="13" stroke={ring} strokeWidth="5.5" />
      <path
        d="M12 16.5h38V50"
        stroke={arm}
        strokeWidth="6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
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
