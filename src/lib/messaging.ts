import { Resend } from "resend";
import twilio from "twilio";
import { config } from "./config";
import { prisma } from "./db";

type Log = { bookingId?: string; template: string };

let resend: Resend | null = null;
let tw: ReturnType<typeof twilio> | null = null;

export async function sendEmail(opts: { to: string; subject: string; html: string; text: string } & Log) {
  const { to, subject, html, text, bookingId, template } = opts;
  if (!to) return;
  if (!config.emailEnabled) {
    console.log(`[email skipped: no RESEND_API_KEY] ${template} -> ${to}: ${subject}`);
    await prisma.notificationLog.create({ data: { bookingId, channel: "EMAIL", template, to, status: "SKIPPED" } });
    return;
  }
  try {
    resend ??= new Resend(process.env.RESEND_API_KEY);
    const { error } = await resend.emails.send({
      from: config.emailFrom,
      to,
      subject,
      html,
      text,
      ...(config.emailReplyTo ? { replyTo: config.emailReplyTo } : {}),
    });
    if (error) throw new Error(error.message);
    await prisma.notificationLog.create({ data: { bookingId, channel: "EMAIL", template, to, status: "SENT" } });
  } catch (e) {
    console.error(`[email failed] ${template} -> ${to}`, e);
    await prisma.notificationLog.create({ data: { bookingId, channel: "EMAIL", template, to, status: "FAILED", error: String(e) } });
  }
}

export async function sendSms(opts: { to: string; body: string } & Log) {
  const { to, body, bookingId, template } = opts;
  if (!to) return;
  if (!config.smsEnabled) {
    console.log(`[sms skipped: Twilio not configured] ${template} -> ${to}: ${body}`);
    await prisma.notificationLog.create({ data: { bookingId, channel: "SMS", template, to, status: "SKIPPED" } });
    return;
  }
  try {
    tw ??= twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
    await tw.messages.create({
      to,
      body,
      ...(process.env.TWILIO_MESSAGING_SERVICE_SID
        ? { messagingServiceSid: process.env.TWILIO_MESSAGING_SERVICE_SID }
        : { from: process.env.TWILIO_FROM }),
    });
    await prisma.notificationLog.create({ data: { bookingId, channel: "SMS", template, to, status: "SENT" } });
  } catch (e) {
    console.error(`[sms failed] ${template} -> ${to}`, e);
    await prisma.notificationLog.create({ data: { bookingId, channel: "SMS", template, to, status: "FAILED", error: String(e) } });
  }
}
