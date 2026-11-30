import Link from "next/link";
import { Logo } from "@/components/Logo";
import { logout } from "./actions";

export function AdminNav() {
  return (
    <header className="border-b border-line bg-ink text-white">
      <div className="container-x flex h-16 items-center justify-between gap-4">
        <Link href="/admin"><Logo variant="dark" className="text-[13px]" /></Link>
        <nav className="flex items-center gap-5 text-sm font-semibold text-white/80">
          <Link href="/admin" className="hover:text-sky">Jobs</Link>
          <Link href="/admin/tradies" className="hover:text-sky">Tradies</Link>
          <Link href="/admin/services" className="hover:text-sky">Services</Link>
          <form action={logout}><button className="hover:text-sky">Log out</button></form>
        </nav>
      </div>
    </header>
  );
}
