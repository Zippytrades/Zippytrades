import type { Metadata } from "next";
import { brand } from "@/lib/brand";
import { cutoffLabel } from "@/lib/time";

export const metadata: Metadata = { title: "Terms & same-day guarantee" };

// DRAFT: have these reviewed before launch (Australian Consumer Law applies).
export default function Terms() {
  const cutoff = cutoffLabel();
  return (
    <div className="container-x max-w-3xl py-14">
      <h1 className="text-3xl font-extrabold tracking-tight">Terms & same-day guarantee</h1>
      <p className="mt-2 text-sm text-muted">Last updated {new Date().getFullYear()}</p>
      <div className="mt-8 space-y-8 leading-relaxed text-slate-700 [&_h2]:mb-2 [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-ink [&_li]:ml-5 [&_li]:list-disc">
        <section id="guarantee">
          <h2>Same-day guarantee</h2>
          <p>
            If you request a job for today through our website before {cutoff} (Brisbane time) and we confirm it, we&apos;ll have a licensed tradie
            attend the same day. If we don&apos;t attend that day, we&apos;ll waive your call-out fee.
          </p>
          <ul className="mt-2">
            <li>Applies to addresses within our service area ({brand.serviceArea}).</li>
            <li>Doesn&apos;t apply if we can&apos;t access the property, or you ask to reschedule.</li>
            <li>Doesn&apos;t apply in severe weather, natural disasters, or other events outside our control.</li>
            <li>If we can&apos;t take your job, we&apos;ll tell you quickly and release the hold on your card.</li>
          </ul>
        </section>
        <section>
          <h2>Bookings and payment</h2>
          <p>
            When you request a job we place a hold on your card for the call-out fee shown at booking. We charge it only once we confirm your job. The call-out fee
            covers travel and the first 30 minutes of labour. Additional labour and parts are quoted on site and only go ahead with your approval.
          </p>
        </section>
        <section>
          <h2>Cancellations</h2>
          <p>You can cancel free of charge until your tradie is on the way. Call us on {brand.phone}.</p>
        </section>
        <section>
          <h2>Your rights</h2>
          <p>Nothing in these terms limits your rights under the Australian Consumer Law.</p>
        </section>
        <section>
          <h2>Contact</h2>
          <p>{brand.name} · {brand.abn} · {brand.email} · {brand.phone}</p>
        </section>
      </div>
    </div>
  );
}
