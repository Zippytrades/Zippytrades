import type { Booking, Service, Trade, Tradie } from "@prisma/client";
import { brand } from "./brand";
import { config } from "./config";
import { emailLayout, emailText, type Row } from "./emailLayout";
import { displayPhone, money } from "./format";
import { sendEmail, sendSms } from "./messaging";
import { formatDate, friendlyDate, windowLabels } from "./time";

export type FullBooking = Booking & { service: Service & { trade: Trade }; tradie: Tradie | null };

const firstName = (b: Booking) => b.customerName.trim().split(/\s+/)[0];
export const bookingUrl = (b: Booking) => `${config.siteUrl}/booking/${b.ref}?t=${b.accessToken}`;
const adminUrl = (b: Booking) => `${config.siteUrl}/admin/bookings/${b.id}`;

function summaryRows(b: FullBooking): Row[] {
  return [
    ["Reference", b.ref],
    ["Service", `${b.service.trade.name}: ${b.service.name}`],
    ["Date", formatDate(b.preferredDate)],
    ["Time", b.arrivalWindow || windowLabels[b.preferredWindow]],
    ["Address", `${b.address}, ${b.suburb} ${b.postcode}`],
  ];
}

async function email(b: FullBooking, template: string, subject: string, content: Parameters<typeof emailLayout>[0], to = b.email) {
  await sendEmail({ to, subject, html: emailLayout(content), text: emailText(content), bookingId: b.id, template });
}

/** Customer has submitted a request (and the card hold is in place). */
export async function notifyRequestReceived(b: FullBooking) {
  const paid = b.paymentStatus === "AUTHORISED";
  await email(b, "request_received", `We've got your request (${b.ref})`, {
    preheader: "We're lining up a tradie now. You'll hear from us shortly.",
    heading: `Thanks ${firstName(b)}, we're on it.`,
    paragraphs: [
      b.sameDayEligible
        ? "Your request is covered by our same-day guarantee. We're lining up a licensed tradie now and will confirm your arrival window shortly."
        : "We're lining up a licensed tradie now and will confirm your arrival window shortly.",
      paid
        ? `We've placed a hold of ${money(b.amountCents)} on your card for the call-out fee. You're only charged once we confirm your job. If we can't take it, the hold is released.`
        : "",
    ].filter(Boolean),
    rows: summaryRows(b),
    cta: { label: "View your booking", url: bookingUrl(b) },
  });
  await sendSms({
    to: b.phone,
    template: "request_received",
    bookingId: b.id,
    body: `${brand.name}: Thanks ${firstName(b)}, we've got your request ${b.ref}. We'll text you as soon as your tradie is confirmed.`,
  });

  // Alert the business
  if (config.adminEmail) {
    await email(
      b,
      "admin_new_request",
      `New job request ${b.ref}: ${b.service.name}, ${b.suburb}${b.sameDayEligible ? " (SAME DAY)" : ""}`,
      {
        preheader: `${b.customerName} in ${b.suburb} needs ${b.service.name}`,
        heading: "New job request",
        paragraphs: [b.details],
        rows: [...summaryRows(b), ["Customer", b.customerName], ["Phone", displayPhone(b.phone)], ["Email", b.email], ["Payment", b.paymentStatus]],
        cta: { label: "Open in dashboard", url: adminUrl(b) },
      },
      config.adminEmail,
    );
  }
  if (config.adminPhone) {
    await sendSms({
      to: config.adminPhone,
      template: "admin_new_request",
      bookingId: b.id,
      body: `New ${b.sameDayEligible ? "SAME-DAY " : ""}job ${b.ref}: ${b.service.name}, ${b.suburb}. ${adminUrl(b)}`,
    });
  }
}

export async function notifyConfirmed(b: FullBooking) {
  const tradie = b.tradie?.name ? b.tradie.name.split(" ")[0] : "your tradie";
  await email(b, "confirmed", `Confirmed: ${b.service.name} ${friendlyDate(b.preferredDate)}`, {
    preheader: `${tradie} will be there ${b.arrivalWindow ?? ""}`,
    heading: "Your job is confirmed",
    paragraphs: [
      `Good news ${firstName(b)}, ${tradie === "your tradie" ? "a licensed tradie" : tradie} will be with you ${friendlyDate(b.preferredDate)}${b.arrivalWindow ? `, ${b.arrivalWindow}` : ""}.`,
      "We'll text you when they're on the way.",
      b.paymentStatus === "CAPTURED" ? `Your call-out fee of ${money(b.amountCents)} has now been charged. Any extra parts or labour will be quoted on site before work starts.` : "",
    ].filter(Boolean),
    rows: summaryRows(b),
    cta: { label: "View your booking", url: bookingUrl(b) },
  });
  await sendSms({
    to: b.phone,
    template: "confirmed",
    bookingId: b.id,
    body: `${brand.name}: Confirmed! ${tradie === "your tradie" ? "Your tradie" : tradie} will be with you ${friendlyDate(b.preferredDate)}${b.arrivalWindow ? `, ${b.arrivalWindow}` : ""}. We'll text when they're on the way. Ref ${b.ref}`,
  });
  if (b.tradie?.phone) {
    await sendSms({
      to: b.tradie.phone,
      template: "tradie_job_assigned",
      bookingId: b.id,
      body: `${brand.name} job ${b.ref}: ${b.service.name}, ${b.address}, ${b.suburb}. ${friendlyDate(b.preferredDate)} ${b.arrivalWindow ?? ""}. Customer ${b.customerName} ${displayPhone(b.phone)}. Notes: ${b.details.slice(0, 200)}`,
    });
  }
}

export async function notifyOnTheWay(b: FullBooking) {
  const tradie = b.tradie?.name ? b.tradie.name.split(" ")[0] : "Your tradie";
  const eta = b.etaMinutes ? ` and should arrive in about ${b.etaMinutes} minutes` : "";
  await sendSms({
    to: b.phone,
    template: "on_the_way",
    bookingId: b.id,
    body: `${brand.name}: ${tradie} is on the way${eta}. Track your job: ${bookingUrl(b)}`,
  });
  await email(b, "on_the_way", `${tradie} is on the way`, {
    preheader: `${tradie} is on the way${eta}.`,
    heading: `${tradie} is on the way`,
    paragraphs: [`${tradie} has left${eta}. Please make sure there's clear access to the work area and your switchboard if needed.`],
    rows: summaryRows(b),
    cta: { label: "View your booking", url: bookingUrl(b) },
  });
}

export async function notifyCompleted(b: FullBooking) {
  await email(b, "completed", `Job complete: ${b.service.name}`, {
    preheader: "Thanks for choosing us.",
    heading: "All done. Thanks for choosing us!",
    paragraphs: [
      `Thanks ${firstName(b)}, your job is complete. If anything isn't right, reply to this email and we'll sort it.`,
      "If you were happy with the job, a quick review helps other locals find us.",
    ],
    rows: summaryRows(b),
    ...(process.env.NEXT_PUBLIC_REVIEW_URL ? { cta: { label: "Leave a review", url: process.env.NEXT_PUBLIC_REVIEW_URL } } : {}),
  });
  await sendSms({
    to: b.phone,
    template: "completed",
    bookingId: b.id,
    body: `${brand.name}: Thanks ${firstName(b)}, your job ${b.ref} is complete.${process.env.NEXT_PUBLIC_REVIEW_URL ? ` Happy with it? Leave us a review: ${process.env.NEXT_PUBLIC_REVIEW_URL}` : ""}`,
  });
}

export async function notifyDeclined(b: FullBooking) {
  await email(b, "declined", `About your request ${b.ref}`, {
    preheader: "We're sorry, we can't take this job.",
    heading: "Sorry, we can't take this one",
    paragraphs: [
      `Hi ${firstName(b)}, unfortunately we can't take your job this time.${b.declineReason ? ` ${b.declineReason}` : ""}`,
      b.paymentStatus === "RELEASED" ? "You have not been charged. The hold on your card has been released (your bank may take a few days to show this)." : "You have not been charged.",
    ],
    rows: summaryRows(b),
  });
  await sendSms({
    to: b.phone,
    template: "declined",
    bookingId: b.id,
    body: `${brand.name}: Sorry ${firstName(b)}, we can't take job ${b.ref} this time. You haven't been charged. Check your email for details.`,
  });
}
