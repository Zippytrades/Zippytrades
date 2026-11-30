/**
 * Zippy Trades logo: Z with a coral forward arrow, lowercase "zippy" wordmark.
 * Scales with font-size: pass a text-* class (e.g. "text-[16px]").
 * variant "light" = forest on cream/white, "dark" = white on forest.
 */
export function ZMark({ color = "currentColor", arrow = "var(--brand)", className = "" }: { color?: string; arrow?: string; className?: string }) {
  return (
    <svg viewBox="200 190 640 640" className={className} aria-hidden>
      <path d="M245 245h458L283 683h362" fill="none" stroke={color} strokeWidth="76" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M663 587l117 96-117 95" fill="none" stroke={arrow} strokeWidth="76" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Logo({ variant = "light", className = "text-[16px]", showTrades = false }: { variant?: "light" | "dark"; className?: string; showTrades?: boolean }) {
  const main = variant === "dark" ? "#ffffff" : "var(--forest)";
  return (
    <span className={`inline-flex items-center gap-[0.45em] leading-none ${className}`} role="img" aria-label="Zippy Trades">
      <span className="grid h-[2.4em] w-[2.4em] place-items-center rounded-[0.62em]" style={{ background: variant === "dark" ? "rgba(255,255,255,0.08)" : "var(--forest)" }}>
        <ZMark color="#fff" className="h-[1.55em] w-[1.55em]" />
      </span>
      <span className="flex flex-col">
        <span className="font-display text-[1.65em] font-bold leading-[0.9] tracking-[-0.03em]" style={{ color: main }}>
          zippy
        </span>
        {showTrades && (
          <span className="mt-[0.15em] font-display text-[0.6em] font-semibold uppercase tracking-[0.3em]" style={{ color: variant === "dark" ? "var(--mist)" : "var(--muted)" }}>
            trades
          </span>
        )}
      </span>
    </span>
  );
}

/** App icon: forest rounded square with the Z-arrow. */
export function LogoMark({ className = "h-10 w-10" }: { className?: string }) {
  return (
    <span className={`grid place-items-center rounded-[23%] bg-forest ${className}`} aria-hidden>
      <ZMark color="#fff" className="h-[64%] w-[64%]" />
    </span>
  );
}
