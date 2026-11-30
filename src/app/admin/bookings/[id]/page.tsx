import Link from "next/link";
import { notFound } from "next/navigation";
import { StatusBadge } from "@/components/StatusBadge";
import { brand } from "@/lib/brand";
import { prisma } from "@/lib/db";
import { displayPhone, money } from "@/lib/format";
import { bookingUrl } from "@/lib/notifications";
import { formatDate, formatDateTime, windowLabels } from "@/lib/time";
import { AdminNav } from "../../AdminNav";
import { Actions } from "./Actions";

export const dynamic = "force-dynamic";

export default async function BookingAdmin({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const b = await prisma.booking.findUnique({
    where: { id },
    include: { service: { include: { trade: true } }, tradie: true, notifications: { orderBy: { createdAt: "desc" } } },
  });
  if (!b) notFound();
  const tradies = await prisma.tradie.findMany({ where: { active: true }, orderBy: { name: "asc" } });
  const suitable = tradies.filter((t) => t.tradeSlugs.length === 0 || t.tradeSlugs.includes(b.service.trade.slug));

  return (
    <>
      <AdminNav />
      <div className="container-x py-8">
        <Link href="/admin" className="text-sm font-semibold text-muted hover:text-ink">← All jobs</Link>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-extrabold">{b.ref}</h1>
          <StatusBadge status={b.status} />
          {b.sameDayEligible && <span className="rounded-full bg-mint px-2.5 py-1 text-xs font-extrabold">SAME-DAY GUARANTEE</span>}
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
          <div className="space-y-6">
            <div className="card p-6">
              <h2 className="text-lg font-bold">{b.service.trade.name}: {b.service.name}</h2>
              <p className="mt-3 whitespace-pre-wrap rounded-xl bg-surface p-4 text-sm">{b.details}</p>
              <dl className="mt-5 grid gap-4 text-sm sm:grid-cols-2">
                <Item k="Customer" v={b.customerName} />
                <Item k="Phone" v={<a className="text-brand" href={`tel:${b.phone}`}>{displayPhone(b.phone)}</a>} />
                <Item k="Email" v={<a className="text-brand" href={`mailto:${b.email}`}>{b.email}</a>} />
                <Item k="Address" v={<a className="text-brand" target="_blank" href={`https://maps.google.com/?q=${encodeURIComponent(`${b.address}, ${b.suburb} ${brand.state} ${b.postcode}`)}`}>{b.address}, {b.suburb} {b.postcode}</a>} />
                <Item k="Requested for" v={`${formatDate(b.preferredDate)} · ${windowLabels[b.preferredWindow]}`} />
                <Item k="Arrival window" v={b.arrivalWindow ?? "Not set"} />
                <Item k="Access notes" v={b.accessNotes || "None"} />
                <Item k="Tradie" v={b.tradie ? `${b.tradie.name} (${displayPhone(b.tradie.phone)})` : "Not assigned"} />
                <Item k="Call-out fee" v={`${money(b.amountCents)} · ${b.paymentStatus}`} />
                <Item k="Requested at" v={formatDateTime(b.createdAt)} />
                {b.declineReason && <Item k="Decline reason" v={b.declineReason} />}
                <Item k="Customer link" v={<a className="text-brand" target="_blank" href={bookingUrl(b)}>Open customer view</a>} />
              </dl>
              {b.stripePaymentIntentId && (
                <p className="mt-4 text-xs text-muted">
                  Stripe: <a className="text-brand" target="_blank" href={`https://dashboard.stripe.com/payments/${b.stripePaymentIntentId}`}>{b.stripePaymentIntentId}</a>
                </p>
              )}
            </div>

            <div className="card p-6">
              <h3 className="font-bold">Messages sent</h3>
              {b.notifications.length === 0 ? (
                <p className="mt-2 text-sm text-muted">None yet.</p>
              ) : (
                <ul className="mt-3 divide-y divide-line text-sm">
                  {b.notifications.map((n) => (
                    <li key={n.id} className="flex items-center justify-between gap-3 py-2">
                      <span><b>{n.channel}</b> · {n.template.replace(/_/g, " ")} → {n.to}</span>
                      <span className={`text-xs font-bold ${n.status === "SENT" ? "text-emerald-700" : n.status === "FAILED" ? "text-red-600" : "text-muted"}`} title={n.error ?? ""}>
                        {n.status} · {formatDateTime(n.createdAt)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          <Actions
            booking={{ id: b.id, status: b.status, arrivalWindow: b.arrivalWindow ?? "", adminNotes: b.adminNotes, tradieId: b.tradieId ?? "", preferredWindow: b.preferredWindow, paymentStatus: b.paymentStatus, amount: money(b.amountCents) }}
            tradies={suitable.map((t) => ({ id: t.id, name: t.name }))}
          />
        </div>
      </div>
    </>
  );
}

function Item({ k, v }: { k: string; v: React.ReactNode }) {
  return (
    <div>
      <dt className="text-muted">{k}</dt>
      <dd className="font-semibold">{v}</dd>
    </div>
  );
}
