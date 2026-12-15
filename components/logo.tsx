import { BRAND_ENGLISH, BRAND_NAME } from "@/lib/constants";

type LogoLockupProps = {
  /** Light page uses forest text. Dark footer uses ivory text. */
  tone?: "light" | "dark";
  variant?: "header" | "footer";
};

/**
 * Typographic lockup: serif title, a short forest rule, tracked English name.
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
      <span className="logo-name">{BRAND_NAME}</span>
      <span className="logo-rule" aria-hidden="true" />
      <span className="logo-en">{BRAND_ENGLISH}</span>
    </span>
  );
}
