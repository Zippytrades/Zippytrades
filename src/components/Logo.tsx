/**
 * Zippy Trades "Forward Z" logo: Z with a forward arrow, lowercase "zippy", "trades" beneath.
 * Scales with font-size: pass a text-* class (e.g. "text-[22px]").
 * variant "dark" = for navy/blue backgrounds (white Z + wordmark), "light" = for white/ice backgrounds (navy).
 */
export function ZMark({ color = "currentColor", arrow = "var(--sky)", className = "" }: { color?: string; arrow?: string; className?: string }) {
  return (
    <svg viewBox="0 0 64 56" className={className} aria-hidden>
      <path d="M8 9h40L12 44h18" fill="none" stroke={color} strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M33 44h17m-7-8 8 8-8 8" fill="none" stroke={arrow} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Logo({ variant = "light", className = "text-[22px]", showTrades = true }: { variant?: "light" | "dark"; className?: string; showTrades?: boolean }) {
  const main = variant === "dark" ? "#ffffff" : "var(--ink)";
  const sub = variant === "dark" ? "var(--sky)" : "var(--brand)";
  return (
    <span className={`inline-flex items-center gap-[0.35em] leading-none ${className}`} role="img" aria-label="Zippy Trades">
      <ZMark color={main} className="h-[1.75em] w-[2em]" />
      <span className="flex flex-col items-center">
        <span className="font-display text-[1.6em] font-bold leading-[0.9] tracking-[-0.03em]" style={{ color: main }}>
          zippy
        </span>
        {showTrades && (
          <span className="mt-[0.1em] font-display text-[0.62em] font-semibold tracking-[0.32em]" style={{ color: sub }}>
            trades
          </span>
        )}
      </span>
    </span>
  );
}

/** App icon: navy rounded square with the Z-arrow. */
export function LogoMark({ className = "h-10 w-10" }: { className?: string }) {
  return (
    <span className={`grid place-items-center rounded-[26%] bg-ink ${className}`} aria-hidden>
      <ZMark color="#fff" className="h-[58%] w-[62%]" />
    </span>
  );
}
