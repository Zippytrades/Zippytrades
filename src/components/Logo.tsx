/**
 * Zippy Trades wordmark: retro script "Zippy", roofline, cherry swoosh and TRADES ribbon.
 * Sized with font-size, so pass a text-* class (e.g. "text-[30px]") to scale it.
 * Variants: "light" for cream/white backgrounds, "pink" for bubblegum, "dark" for chocolate.
 */
export function Logo({ variant = "light", className = "text-[26px]" }: { variant?: "light" | "pink" | "dark"; className?: string }) {
  const word = variant === "light" ? "var(--pink)" : variant === "dark" ? "var(--pink)" : "var(--cream)";
  const shadow = variant === "dark" ? "#1f1412" : "var(--ink)";
  const roof = variant === "dark" ? "var(--cream)" : "var(--ink)";
  const ribbon = variant === "dark" ? "var(--mint)" : "var(--brand)";
  const ribbonText = variant === "dark" ? "var(--ink)" : "var(--cream)";
  const swoosh = variant === "dark" ? "var(--mint)" : "var(--brand)";

  return (
    <span className={`relative inline-flex select-none flex-col items-center leading-none ${className}`} aria-label="Zippy Trades" role="img">
      {/* roofline */}
      <svg viewBox="0 0 100 24" className="absolute left-1/2 top-[-0.32em] h-[0.6em] w-[2.4em] -translate-x-[40%]" aria-hidden>
        <path d="M6 22 50 3l44 19" fill="none" stroke={roof} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {/* sparkle */}
      <svg viewBox="0 0 20 20" className="absolute right-[-0.45em] top-[-0.1em] h-[0.42em] w-[0.42em]" aria-hidden>
        <path d="M10 0c.8 5 4.2 9.2 10 10-5.8.8-9.2 5-10 10-.8-5-4.2-9.2-10-10 5.8-.8 9.2-5 10-10Z" fill="var(--mint)" />
      </svg>
      <span
        className="relative z-10 font-script text-[1.9em] leading-[0.95] tracking-[-0.01em]"
        style={{ color: word, textShadow: `0.06em 0.06em 0 ${shadow}`, WebkitTextStroke: `0.012em ${shadow}` }}
      >
        Zippy
      </span>
      {/* swoosh */}
      <svg viewBox="0 0 100 10" className="relative z-20 -mt-[0.5em] mb-[0.12em] h-[0.3em] w-[3.6em]" aria-hidden>
        <path d="M2 7C30 3 70 2 98 4" fill="none" stroke={swoosh} strokeWidth="4" strokeLinecap="round" />
      </svg>
      <span
        className="relative z-10 -mt-[0.05em] px-[0.9em] py-[0.12em] text-[0.42em] font-black uppercase tracking-[0.28em]"
        style={{ background: ribbon, color: ribbonText, clipPath: "polygon(0 50%, 0.7em 0, calc(100% - 0.7em) 0, 100% 50%, calc(100% - 0.7em) 100%, 0.7em 100%)" }}
      >
        Trades
      </span>
    </span>
  );
}

/** Compact "Z" app icon, matching the favicon. */
export function LogoMark({ className = "h-10 w-10" }: { className?: string }) {
  return (
    <span className={`grid place-items-center rounded-[28%] border-2 border-ink bg-pink ${className}`} aria-hidden>
      <span className="font-script text-[1.6em] leading-none text-cream" style={{ textShadow: "0.05em 0.05em 0 var(--ink)" }}>Z</span>
    </span>
  );
}
