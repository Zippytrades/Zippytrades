"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { config } from "@/lib/config";
import { prisma } from "@/lib/db";
import { makeRef, makeToken, normaliseAuPhone } from "@/lib/format";
import { notifyRequestReceived } from "@/lib/notifications";
import { stripe } from "@/lib/stripe";
import { addDays, brisbaneToday, isBeforeSameDayCutoff } from "@/lib/time";

export type BookingState = { errors?: Record<string, string>; message?: string };

const schema = z.object({
  serviceId: z.string().min(1, "Choose a service"),
  details: z.string().trim().min(10, "Tell us a little more (at least 10 characters)").max(2000),
  preferredDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a day"),
  preferredWindow: z.enum(["ASAP", "MORNING", "AFTERNOON", "EVENING"], { message: "Choose a time" }),
  customerName: z.string().trim().min(2, "Enter your name").max(100),
  phone: z.string().trim().min(8, "Enter your mobile number"),
  email: z.string().trim().email("Enter a valid email"),
  address: z.string().trim().min(4, "Enter your street address").max(200),
  suburb: z.string().trim().min(2, "Enter your suburb").max(80),
  postcode: z.string().trim().regex(/^\d{4}$/, "Enter a 4-digit postcode"),
  accessNotes: z.string().trim().max(500).optional().default(""),
  agree: z.literal("on", { message: "Please accept the terms to continue" }),
});

function postcodeServiced(pc: string) {
  const ranges = process.env.SERVICE_POSTCODES?.trim();
  if (!ranges) return true;
  const n = Number(pc);
  return ranges.split(",").some((r) => {
    const [a, b] = r.split("-").map((x) => Number(x.trim()));
    return b ? n >= a && n <= b : n === a;
  });
}

export async function createBooking(_: BookingState, formData: FormData): Promise<BookingState> {
  const parsed = schema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const issue of parsed.error.issues) errors[String(issue.path[0])] ??= issue.message;
    return { errors, message: "Please check the highlighted fields." };
  }
  const d = parsed.data;

  const phone = normaliseAuPhone(d.phone);
  if (!phone) return { errors: { phone: "Enter a valid Australian phone number" }, message: "Please check the highlighted fields." };
  if (!postcodeServiced(d.postcode)) {
    return { errors: { postcode: "Sorry, we don't service this area yet" }, message: "We don't cover that postcode yet." };
  }

  const today = brisbaneToday();
  if (d.preferredDate < today || d.preferredDate > addDays(today, 14)) {
    return { errors: { preferredDate: "Choose a day in the next two weeks" } };
  }

  const service = await prisma.service.findFirst({ where: { id: d.serviceId, active: true, trade: { active: true } }, include: { trade: true } });
  if (!service) return { errors: { serviceId: "That service isn't available" } };

  const sameDayEligible = d.preferredDate === today && isBeforeSameDayCutoff();

  const booking = await prisma.booking.create({
    data: {
      ref: makeRef(),
      accessToken: makeToken(),
      serviceId: service.id,
      customerName: d.customerName,
      email: d.email.toLowerCase(),
      phone,
      address: d.address,
      suburb: d.suburb,
      postcode: d.postcode,
      details: d.details,
      accessNotes: d.accessNotes,
      preferredDate: new Date(d.preferredDate + "T00:00:00Z"),
      preferredWindow: d.preferredWindow,
      sameDayEligible,
      amountCents: service.calloutFeeCents,
    },
  });

  const successUrl = `${config.siteUrl}/book/success?ref=${booking.ref}&t=${booking.accessToken}`;

  if (!config.stripeEnabled) {
    // Payments not configured (local dev): skip straight to "requested".
    const full = await prisma.booking.update({
      where: { id: booking.id },
      data: { status: "REQUESTED", paymentStatus: "NOT_REQUIRED" },
      include: { service: { include: { trade: true } }, tradie: true },
    });
    await notifyRequestReceived(full);
    redirect(successUrl);
  }

  const session = await stripe().checkout.sessions.create({
    mode: "payment",
    customer_email: booking.email,
    client_reference_id: booking.id,
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency: "aud",
          unit_amount: service.calloutFeeCents,
          product_data: {
            name: `${service.trade.name} call-out: ${service.name}`,
            description: "Card hold only. You're charged once we confirm your job.",
          },
        },
      },
    ],
    payment_intent_data: {
      capture_method: "manual", // authorise now, capture when the job is confirmed
      description: `Zippy Trades ${booking.ref}`,
      metadata: { bookingId: booking.id, ref: booking.ref },
    },
    metadata: { bookingId: booking.id, ref: booking.ref },
    expires_at: Math.floor(Date.now() / 1000) + 30 * 60,
    success_url: successUrl + "&session_id={CHECKOUT_SESSION_ID}",
    cancel_url: `${config.siteUrl}/book?service=${service.id}&cancelled=1`,
  });

  await prisma.booking.update({ where: { id: booking.id }, data: { stripeCheckoutSessionId: session.id } });
  redirect(session.url!);
}
