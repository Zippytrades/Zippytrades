import Link from "next/link";
import { brand } from "@/lib/brand";
import { Logo } from "./Logo";

export function Footer() {
  return (
    <footer className="bg-ink text-cream/80">
      <div className="container-x grid gap-10 py-14 md:grid-cols-4">
        <div className="md:col-span-2">
          <Logo variant="dark" className="text-[26px]" />
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-cream/60">
            {brand.tagline} Licensed, insured tradies at your door the same day.
          </p>
        </div>
        <div>
          <p className="mb-3 text-sm font-bold text-pink">Get in touch</p>
          <ul className="space-y-2 text-sm">
            <li><a href={`tel:${brand.phone.replace(/\s/g, "")}`} className="hover:text-pink">{brand.phone}</a></li>
            <li><a href={`mailto:${brand.email}`} className="hover:text-pink">{brand.email}</a></li>
          </ul>
        </div>
        <div>
          <p className="mb-3 text-sm font-bold text-pink">Company</p>
          <ul className="space-y-2 text-sm">
            <li><Link href="/book" className="hover:text-pink">Book a job</Link></li>
            <li><Link href="/terms" className="hover:text-pink">Terms & guarantee</Link></li>
            <li><Link href="/privacy" className="hover:text-pink">Privacy</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-x flex flex-col gap-2 py-5 text-xs text-cream/50 sm:flex-row sm:justify-between">
          <span>© {new Date().getFullYear()} {brand.name}. {brand.abn}</span>
          <span>{brand.licence}</span>
        </div>
      </div>
    </footer>
  );
}
