import { prisma } from "@/lib/db";
import { AdminNav } from "../AdminNav";
import { toggleTrade, updateService } from "../actions";

export const dynamic = "force-dynamic";

export default async function Services() {
  const trades = await prisma.trade.findMany({ orderBy: { sortOrder: "asc" }, include: { services: { orderBy: { sortOrder: "asc" } } } });
  return (
    <>
      <AdminNav />
      <div className="container-x space-y-6 py-8">
        <p className="text-sm text-muted">Call-out fees include GST. To add new trades or services, see the README (one database row each, no code changes).</p>
        {trades.map((t) => (
          <div key={t.id} className="card overflow-hidden">
            <div className="flex items-center justify-between border-b border-line p-5">
              <div>
                <h2 className="text-lg font-bold">{t.name}</h2>
                <p className="text-sm text-muted">{t.active ? "Live on the website" : "Shown as \"coming soon\""}</p>
              </div>
              <form action={toggleTrade}>
                <input type="hidden" name="id" value={t.id} />
                <button className={t.active ? "btn-ghost px-3 py-1.5 text-xs" : "btn-primary px-3 py-1.5 text-xs"}>{t.active ? "Switch off" : "Go live"}</button>
              </form>
            </div>
            {t.services.length === 0 ? (
              <p className="p-5 text-sm text-muted">No services yet.</p>
            ) : (
              <ul className="divide-y divide-line">
                {t.services.map((s) => (
                  <li key={s.id}>
                    <form action={updateService} className="flex flex-wrap items-center gap-4 p-4">
                      <input type="hidden" name="id" value={s.id} />
                      <span className="min-w-48 flex-1 font-semibold">{s.name}</span>
                      <label className="flex items-center gap-2 text-sm">$<input name="fee" type="number" step="1" min="1" defaultValue={s.calloutFeeCents / 100} className="input w-24 py-2" /></label>
                      <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="active" defaultChecked={s.active} className="accent-forest" /> Active</label>
                      <button className="btn-ghost px-3 py-2 text-xs">Save</button>
                    </form>
                  </li>
                ))}
              </ul>
            )}
          </div>
        ))}
      </div>
    </>
  );
}
