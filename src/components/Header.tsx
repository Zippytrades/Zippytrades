import Link from "next/link";
import { brand } from "@/lib/brand";
import { Logo } from "./Logo";

export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b-[1.5px] border-ink bg-cream/95 backdrop-blur">
      <div className="container-x flex h-[76px] items-center justify-between gap-4">
        <Link href="/" aria-label={`${brand.name} home`} className="pt-3">
          <Logo className="text-[22px]" />
        </Link>
        <nav className="hidden items-center gap-7 text-sm font-semibold text-muted md:flex">
          <Link href="/#services" className="hover:text-ink">Services</Link>
          <Link href="/#how" className="hover:text-ink">How it works</Link>
          <Link href="/#guarantee" className="hover:text-ink">Same-day guarantee</Link>
          <Link href="/#faq" className="hover:text-ink">FAQ</Link>
        </nav>
        <div className="flex items-center gap-3">
          <a href={`tel:${brand.phone.replace(/\s/g, "")}`} className="hidden text-sm font-bold text-ink sm:block">
            {brand.phone}
          </a>
          <Link href="/book" className="btn-primary px-5 py-2.5 text-sm">
            Book now
          </Link>
        </div>
      </div>
    </header>
  );
}
