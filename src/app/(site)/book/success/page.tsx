import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LogoMark } from "@/components/Logo";
import { BookingStatus } from "@/components/BookingStatus";
import { finaliseCheckout } from "@/lib/bookings";
import { config } from "@/lib/config";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Request received", robots: { index: false } };

export default async function Success({ searchParams }: { searchParams: Promise<{ ref?: string; t?: string; session_id?: string }> }) {
  const { ref, t, session_id } = await searchParams;
  if (!ref || !t) notFound();

  // Don't wait for the webhook: finalise from the redirect too (idempotent).
  if (session_id && config.stripeEnabled) {
    try {
      await finaliseCheckout(session_id);
    } catch (e) {
      console.error("finaliseCheckout from success page failed", e);
    }
  }

  const booking = await prisma.booking.findFirst({ where: { ref, accessToken: t }, include: { service: { include: { trade: true } }, tradie: true } });
  if (!booking) notFound();

  return (
    <div className="bg-cream py-12">
      <div className="container-x max-w-2xl">
        <div className="mb-8 text-center">
          <LogoMark className="mx-auto h-16 w-16 text-[30px]" />
          <h1 className="mt-4 text-3xl font-black tracking-tight">Request received! <span className="font-script text-[1.2em] font-normal text-brand">We&apos;re on it.</span></h1>
          <p className="mt-2 text-muted">
            We&apos;ve emailed and texted you a copy. We&apos;ll confirm your tradie and arrival window shortly.
          </p>
        </div>
        <BookingStatus booking={booking} />
        <p className="mt-6 text-center text-sm text-muted">
          Bookmark this page to check your booking any time. <Link href="/" className="font-semibold text-brand">Back to home</Link>
        </p>
      </div>
    </div>
  );
}
