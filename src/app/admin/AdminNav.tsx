import Link from "next/link";
import { Logo } from "@/components/Logo";
import { logout } from "./actions";

export function AdminNav() {
  return (
    <header className="border-b border-line bg-forest text-white">
      <div className="container-x flex h-16 items-center justify-between gap-4">
        <Link href="/admin"><Logo variant="dark" className="text-[13px]" /></Link>
        <nav className="flex items-center gap-5 text-sm font-semibold text-white/80">
          <Link href="/admin" className="hover:text-white">Jobs</Link>
          <Link href="/admin/tradies" className="hover:text-white">Tradies</Link>
          <Link href="/admin/services" className="hover:text-white">Services</Link>
          <form action={logout}><button className="hover:text-white">Log out</button></form>
        </nav>
      </div>
    </header>
  );
}
