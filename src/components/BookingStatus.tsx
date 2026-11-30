import type { FullBooking } from "@/lib/notifications";
import { brand } from "@/lib/brand";
import { displayPhone, money } from "@/lib/format";
import { formatDate, windowLabels } from "@/lib/time";

const steps = [
  { key: "REQUESTED", label: "Requested", desc: "We're lining up a licensed tradie." },
  { key: "CONFIRMED", label: "Confirmed", desc: "Your tradie and arrival window are locked in." },
  { key: "ON_THE_WAY", label: "On the way", desc: "Your tradie is heading to you." },
  { key: "COMPLETED", label: "Done", desc: "Job complete. Thanks for choosing us!" },
];

export function BookingStatus({ booking: b }: { booking: FullBooking }) {
  const idx = steps.findIndex((s) => s.key === b.status);
  const closed = b.status === "DECLINED" || b.status === "CANCELLED";

  return (
    <div className="card overflow-hidden">
      <div className="bg-ink p-6 text-white">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Booking {b.ref}</p>
        <h2 className="mt-1 text-2xl font-extrabold">{b.service.name}</h2>
        <p className="mt-1 text-slate-300">
          {formatDate(b.preferredDate)} · {b.arrivalWindow || windowLabels[b.preferredWindow]}
        </p>
        {b.sameDayEligible && !closed && (
          <span className="mt-3 inline-block rounded-full bg-accent px-3 py-1 text-xs font-extrabold text-ink">⚡ Same-day guarantee</span>
        )}
      </div>

      <div className="p-6">
        {closed ? (
          <div className="rounded-xl bg-surface p-4 text-sm">
            <p className="font-bold">{b.status === "DECLINED" ? "We couldn't take this job" : "This booking was cancelled"}</p>
            {b.declineReason && <p className="mt-1 text-muted">{b.declineReason}</p>}
            <p className="mt-1 text-muted">You have not been charged.</p>
          </div>
        ) : b.status === "PENDING_PAYMENT" ? (
          <p className="rounded-xl bg-amber-50 p-4 text-sm text-amber-900">We&apos;re waiting for your payment to go through. This page will update shortly.</p>
        ) : (
          <ol className="space-y-5">
            {steps.map((s, i) => {
              const done = i <= idx;
              return (
                <li key={s.key} className="flex gap-4">
                  <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-sm font-extrabold ${done ? "bg-brand text-white" : "bg-surface text-muted"} ${i === idx ? "ring-4 ring-brand/20" : ""}`}>
                    {done ? "✓" : i + 1}
                  </span>
                  <div>
                    <p className={`font-bold ${done ? "text-ink" : "text-muted"}`}>{s.label}</p>
                    {i === idx && (
                      <p className="text-sm text-muted">
                        {s.key === "ON_THE_WAY" && b.etaMinutes ? `Arriving in about ${b.etaMinutes} minutes.` : s.desc}
                      </p>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>
        )}

        <dl className="mt-6 grid gap-3 border-t border-line pt-6 text-sm sm:grid-cols-2">
          <Item k="Address" v={`${b.address}, ${b.suburb} ${b.postcode}`} />
          {b.tradie && ["CONFIRMED", "ON_THE_WAY", "COMPLETED"].includes(b.status) && <Item k="Your tradie" v={b.tradie.name} />}
          <Item k="Call-out fee" v={`${money(b.amountCents)} ${paymentLabel(b.paymentStatus)}`} />
          <Item k="Need to change something?" v={`Call ${brand.phone}`} />
          <Item k="We'll text" v={displayPhone(b.phone)} />
        </dl>
      </div>
    </div>
  );
}

function paymentLabel(p: string) {
  return (
    { AUTHORISED: "(held, not yet charged)", CAPTURED: "(paid)", RELEASED: "(hold released)", REFUNDED: "(refunded)", NOT_REQUIRED: "", UNPAID: "(unpaid)" } as Record<string, string>
  )[p];
}

function Item({ k, v }: { k: string; v: string }) {
  return (
    <div>
      <dt className="text-muted">{k}</dt>
      <dd className="font-semibold">{v}</dd>
    </div>
  );
}
