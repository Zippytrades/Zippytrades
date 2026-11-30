import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BookingStatus } from "@/components/BookingStatus";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Your booking", robots: { index: false } };

export default async function BookingPage({ params, searchParams }: { params: Promise<{ ref: string }>; searchParams: Promise<{ t?: string }> }) {
  const { ref } = await params;
  const { t } = await searchParams;
  if (!t) notFound();
  const booking = await prisma.booking.findFirst({ where: { ref, accessToken: t }, include: { service: { include: { trade: true } }, tradie: true } });
  if (!booking) notFound();

  return (
    <div className="bg-surface py-12">
      <div className="container-x max-w-2xl">
        <h1 className="mb-6 text-3xl font-extrabold tracking-tight">Your booking</h1>
        <BookingStatus booking={booking} />
        {/* Light auto-refresh so "on the way" shows up without a manual reload */}
        <meta httpEquiv="refresh" content="60" />
      </div>
    </div>
  );
}
