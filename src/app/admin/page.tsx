import Link from "next/link";
import type { BookingStatus, Prisma } from "@prisma/client";
import { StatusBadge } from "@/components/StatusBadge";
import { prisma } from "@/lib/db";
import { displayPhone, money } from "@/lib/format";
import { brisbaneToday, formatDate, formatDateTime, windowLabels } from "@/lib/time";
import { AdminNav } from "./AdminNav";

export const dynamic = "force-dynamic";

const tabs: { key: string; label: string; where: Prisma.BookingWhereInput }[] = [
  { key: "action", label: "Needs action", where: { status: "REQUESTED" } },
  { key: "today", label: "Today", where: { status: { in: ["REQUESTED", "CONFIRMED", "ON_THE_WAY", "COMPLETED"] } } },
  { key: "upcoming", label: "Confirmed", where: { status: { in: ["CONFIRMED", "ON_THE_WAY"] } } },
  { key: "done", label: "Completed", where: { status: "COMPLETED" } },
  { key: "all", label: "All", where: { status: { not: "PENDING_PAYMENT" as BookingStatus } } },
];

export default async function AdminHome({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const { tab = "action" } = await searchParams;
  const current = tabs.find((t) => t.key === tab) ?? tabs[0];
  const today = new Date(brisbaneToday() + "T00:00:00Z");
  const where = current.key === "today" ? { ...current.where, preferredDate: today } : current.where;

  const [bookings, needsAction, todayCount] = await Promise.all([
    prisma.booking.findMany({
      where,
      orderBy: current.key === "action" ? [{ sameDayEligible: "desc" }, { createdAt: "asc" }] : { createdAt: "desc" },
      take: 200,
      include: { service: true, tradie: true },
    }),
    prisma.booking.count({ where: { status: "REQUESTED" } }),
    prisma.booking.count({ where: { preferredDate: today, status: { in: ["REQUESTED", "CONFIRMED", "ON_THE_WAY"] } } }),
  ]);

  return (
    <>
      <AdminNav />
      <div className="container-x py-8">
        <div className="grid gap-4 sm:grid-cols-3">
          <Stat label="Needs confirming" value={needsAction} highlight={needsAction > 0} />
          <Stat label="Open jobs today" value={todayCount} />
          <Stat label="Showing" value={bookings.length} />
        </div>

        <div className="mt-8 flex flex-wrap gap-2">
          {tabs.map((t) => (
            <Link key={t.key} href={`/admin?tab=${t.key}`} className={`rounded-full px-4 py-2 text-sm font-bold ${t.key === current.key ? "border-2 border-ink bg-ink text-cream" : "border-2 border-line bg-white text-muted hover:text-ink"}`}>
              {t.label}
            </Link>
          ))}
        </div>

        <div className="card mt-4 overflow-x-auto">
          {bookings.length === 0 ? (
            <p className="p-10 text-center text-muted">Nothing here right now.</p>
          ) : (
            <table className="w-full min-w-[760px] text-sm">
              <thead className="border-b border-line text-left text-xs uppercase tracking-wide text-muted">
                <tr>
                  <th className="px-4 py-3">Job</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">When</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Fee</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {bookings.map((b) => (
                  <tr key={b.id} className="hover:bg-surface/60">
                    <td className="px-4 py-3">
                      <Link href={`/admin/bookings/${b.id}`} className="font-bold text-brand hover:underline">{b.ref}</Link>
                      <p className="text-muted">{b.service.name}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-semibold">{b.customerName}</p>
                      <p className="text-muted">{b.suburb} · {displayPhone(b.phone)}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-semibold">
                        {formatDate(b.preferredDate)} {b.sameDayEligible && <span className="ml-1 rounded bg-mint px-1.5 py-0.5 text-[10px] font-extrabold">SAME DAY</span>}
                      </p>
                      <p className="text-muted">{b.arrivalWindow || windowLabels[b.preferredWindow]}</p>
                      <p className="text-xs text-muted">Requested {formatDateTime(b.createdAt)}</p>
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={b.status} />
                      {b.tradie && <p className="mt-1 text-xs text-muted">{b.tradie.name}</p>}
                    </td>
                    <td className="px-4 py-3 text-right font-semibold">{money(b.amountCents)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </>
  );
}

function Stat({ label, value, highlight }: { label: string; value: number; highlight?: boolean }) {
  return (
    <div className={`card p-5 ${highlight ? "bg-pink/40" : ""}`}>
      <p className="text-sm text-muted">{label}</p>
      <p className="mt-1 text-3xl font-extrabold">{value}</p>
    </div>
  );
}
