import { prisma } from "@/lib/db";
import { displayPhone } from "@/lib/format";
import { AdminNav } from "../AdminNav";
import { toggleTradie } from "../actions";
import { AddTradie } from "./AddTradie";

export const dynamic = "force-dynamic";

export default async function Tradies() {
  const [tradies, trades] = await Promise.all([
    prisma.tradie.findMany({ orderBy: [{ active: "desc" }, { name: "asc" }], include: { _count: { select: { bookings: true } } } }),
    prisma.trade.findMany({ orderBy: { sortOrder: "asc" } }),
  ]);
  return (
    <>
      <AdminNav />
      <div className="container-x grid gap-6 py-8 lg:grid-cols-[1.5fr_1fr]">
        <div className="card overflow-hidden">
          <h1 className="border-b border-line p-5 text-lg font-bold">Tradies</h1>
          {tradies.length === 0 ? (
            <p className="p-8 text-center text-muted">Add your subcontractors so you can assign them and text them job details.</p>
          ) : (
            <ul className="divide-y divide-line">
              {tradies.map((t) => (
                <li key={t.id} className={`flex items-center justify-between gap-4 p-5 ${t.active ? "" : "opacity-50"}`}>
                  <div>
                    <p className="font-bold">{t.name}</p>
                    <p className="text-sm text-muted">{displayPhone(t.phone)}{t.email ? ` · ${t.email}` : ""}</p>
                    <p className="text-xs text-muted">{t.tradeSlugs.join(", ") || "All trades"} · {t._count.bookings} jobs</p>
                  </div>
                  <form action={toggleTradie}>
                    <input type="hidden" name="id" value={t.id} />
                    <button className="btn-ghost px-3 py-1.5 text-xs">{t.active ? "Deactivate" : "Reactivate"}</button>
                  </form>
                </li>
              ))}
            </ul>
          )}
        </div>
        <AddTradie trades={trades.map((t) => ({ slug: t.slug, name: t.name }))} />
      </div>
    </>
  );
}
