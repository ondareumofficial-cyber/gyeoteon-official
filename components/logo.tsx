type LogoLockupProps = {
  /** Light page uses forest text. Dark footer uses ivory text. The accent line stays amber. */
  tone?: "light" | "dark";
  variant?: "header" | "footer";
};

/**
 * Typographic family lockup: serif 곁에온, a short amber rule, tracked GYEOTEON.
 * The words are real text so screen readers read the brand name.
 */
export function LogoLockup({ tone = "light", variant = "header" }: LogoLockupProps) {
  const classes = [
    "logo-lockup",
    tone === "dark" ? "on-dark" : "",
    variant === "footer" ? "logo-footer" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <span className={classes}>
      <span className="logo-name">곁에온</span>
      <span className="logo-rule" aria-hidden="true" />
      <span className="logo-en">GYEOTEON</span>
    </span>
  );
}
