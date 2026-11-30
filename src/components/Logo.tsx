import { brand } from "@/lib/brand";

/** Placeholder wordmark. Replace with the final logo (e.g. an <Image src="/logo.svg" />). */
export function Logo({ light = false }: { light?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2 font-extrabold tracking-tight">
      <span className="grid h-9 w-9 place-items-center rounded-xl bg-accent text-ink shadow-sm">
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden>
          <path d="M13.5 2 4 13.5h6.5L9.5 22 20 9.5h-6.5L13.5 2Z" />
        </svg>
      </span>
      <span className={`text-xl ${light ? "text-white" : "text-ink"}`}>{brand.name}</span>
    </span>
  );
}
