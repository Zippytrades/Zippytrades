import { prisma } from "./db";
import { stripe } from "./stripe";
import {
  notifyCompleted,
  notifyConfirmed,
  notifyDeclined,
  notifyOnTheWay,
  notifyRequestReceived,
  type FullBooking,
} from "./notifications";

const include = { service: { include: { trade: true } }, tradie: true } as const;

export async function getFullBooking(id: string): Promise<FullBooking> {
  return prisma.booking.findUniqueOrThrow({ where: { id }, include });
}

/**
 * Mark a booking as requested after Stripe checkout succeeds. Idempotent:
 * safe to call from both the webhook and the success page.
 */
export async function finaliseCheckout(sessionId: string) {
  const session = await stripe().checkout.sessions.retrieve(sessionId);
  if (session.status !== "complete") return null;
  const piId = typeof session.payment_intent === "string" ? session.payment_intent : session.payment_intent?.id;
  const { count } = await prisma.booking.updateMany({
    where: { stripeCheckoutSessionId: sessionId, status: "PENDING_PAYMENT" },
    data: { status: "REQUESTED", paymentStatus: "AUTHORISED", stripePaymentIntentId: piId ?? null },
  });
  const booking = await prisma.booking.findUnique({ where: { stripeCheckoutSessionId: sessionId }, include });
  if (count === 1 && booking) await notifyRequestReceived(booking);
  return booking;
}

export async function expireCheckout(sessionId: string) {
  await prisma.booking.updateMany({
    where: { stripeCheckoutSessionId: sessionId, status: "PENDING_PAYMENT" },
    data: { status: "CANCELLED" },
  });
}

export async function confirmBooking(id: string, input: { tradieId: string | null; arrivalWindow: string; adminNotes?: string }) {
  const b = await getFullBooking(id);
  if (b.status !== "REQUESTED") throw new Error(`Can't confirm a booking that is ${b.status}`);
  let paymentStatus = b.paymentStatus;
  if (b.paymentStatus === "AUTHORISED" && b.stripePaymentIntentId) {
    const pi = await stripe().paymentIntents.capture(b.stripePaymentIntentId);
    if (pi.status !== "succeeded") throw new Error(`Payment capture failed (${pi.status})`);
    paymentStatus = "CAPTURED";
  }
  await prisma.booking.update({
    where: { id },
    data: {
      status: "CONFIRMED",
      paymentStatus,
      tradieId: input.tradieId,
      arrivalWindow: input.arrivalWindow,
      confirmedAt: new Date(),
      ...(input.adminNotes !== undefined ? { adminNotes: input.adminNotes } : {}),
    },
  });
  await notifyConfirmed(await getFullBooking(id));
}

export async function declineBooking(id: string, reason: string) {
  const b = await getFullBooking(id);
  if (!["REQUESTED", "CONFIRMED"].includes(b.status)) throw new Error(`Can't decline a booking that is ${b.status}`);
  let paymentStatus = b.paymentStatus;
  if (b.stripePaymentIntentId && b.paymentStatus === "AUTHORISED") {
    await stripe().paymentIntents.cancel(b.stripePaymentIntentId);
    paymentStatus = "RELEASED";
  } else if (b.stripePaymentIntentId && b.paymentStatus === "CAPTURED") {
    await stripe().refunds.create({ payment_intent: b.stripePaymentIntentId });
    paymentStatus = "REFUNDED";
  }
  await prisma.booking.update({ where: { id }, data: { status: "DECLINED", paymentStatus, declineReason: reason || null } });
  await notifyDeclined(await getFullBooking(id));
}

export async function markOnTheWay(id: string, etaMinutes: number | null) {
  const b = await getFullBooking(id);
  if (!["CONFIRMED", "ON_THE_WAY"].includes(b.status)) throw new Error(`Confirm the job first (currently ${b.status})`);
  await prisma.booking.update({ where: { id }, data: { status: "ON_THE_WAY", etaMinutes, onTheWayAt: new Date() } });
  await notifyOnTheWay(await getFullBooking(id));
}

export async function markCompleted(id: string) {
  const b = await getFullBooking(id);
  if (!["CONFIRMED", "ON_THE_WAY"].includes(b.status)) throw new Error(`Can't complete a booking that is ${b.status}`);
  await prisma.booking.update({ where: { id }, data: { status: "COMPLETED", completedAt: new Date() } });
  await notifyCompleted(await getFullBooking(id));
}

export async function saveNotes(id: string, adminNotes: string) {
  await prisma.booking.update({ where: { id }, data: { adminNotes } });
}
