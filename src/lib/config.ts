import { location } from "./location";

export const config = {
  siteUrl: (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, ""),
  timezone: location.timezone,
  /** Requests received before this hour (local time) qualify for the same-day guarantee. */
  sameDayCutoffHour: Number(process.env.SAME_DAY_CUTOFF_HOUR || 14),
  /** Where new-job alerts go. */
  adminEmail: process.env.ADMIN_NOTIFY_EMAIL || "",
  adminPhone: process.env.ADMIN_NOTIFY_PHONE || "",
  emailFrom: process.env.EMAIL_FROM || "Zippy Trades <bookings@zippytrades.com.au>",
  emailReplyTo: process.env.EMAIL_REPLY_TO || "",
  stripeEnabled: Boolean(process.env.STRIPE_SECRET_KEY),
  emailEnabled: Boolean(process.env.RESEND_API_KEY),
  smsEnabled: Boolean(process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN && (process.env.TWILIO_FROM || process.env.TWILIO_MESSAGING_SERVICE_SID)),
};
