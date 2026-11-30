import Link from "next/link";
import { Logo } from "@/components/Logo";
import { logout } from "./actions";

export function AdminNav() {
  return (
    <header className="border-b-[1.5px] border-ink bg-ink text-cream">
      <div className="container-x flex h-16 items-center justify-between gap-4">
        <Link href="/admin"><Logo variant="dark" className="text-[17px]" /></Link>
        <nav className="flex items-center gap-5 text-sm font-semibold text-cream/80">
          <Link href="/admin" className="hover:text-pink">Jobs</Link>
          <Link href="/admin/tradies" className="hover:text-pink">Tradies</Link>
          <Link href="/admin/services" className="hover:text-pink">Services</Link>
          <form action={logout}><button className="hover:text-pink">Log out</button></form>
        </nav>
      </div>
    </header>
  );
}
