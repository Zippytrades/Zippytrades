import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { addDays, brisbaneToday, cutoffLabel, isBeforeSameDayCutoff } from "@/lib/time";
import { BookingForm } from "./BookingForm";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Book a job" };

export default async function BookPage({ searchParams }: { searchParams: Promise<{ service?: string; cancelled?: string }> }) {
  const sp = await searchParams;
  const trades = await prisma.trade.findMany({
    where: { active: true },
    orderBy: { sortOrder: "asc" },
    include: { services: { where: { active: true }, orderBy: { sortOrder: "asc" } } },
  });
  const today = brisbaneToday();
  const days = Array.from({ length: 8 }, (_, i) => addDays(today, i));

  return (
    <div className="bg-surface py-10 sm:py-14">
      <div className="container-x max-w-3xl">
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Book a job</h1>
        <p className="mt-2 text-muted">Takes about 2 minutes. You&apos;re only charged once we confirm.</p>
        {sp.cancelled && (
          <p className="mt-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
            Payment wasn&apos;t completed, so your request hasn&apos;t been sent. You can try again below.
          </p>
        )}
        <BookingForm
          trades={trades.map((t) => ({
            id: t.id,
            name: t.name,
            icon: t.icon,
            services: t.services.map((s) => ({ id: s.id, name: s.name, description: s.description, fee: s.calloutFeeCents, priceNote: s.priceNote })),
          }))}
          days={days}
          today={today}
          sameDayOpen={isBeforeSameDayCutoff()}
          cutoff={cutoffLabel()}
          initialServiceId={sp.service}
        />
      </div>
    </div>
  );
}
