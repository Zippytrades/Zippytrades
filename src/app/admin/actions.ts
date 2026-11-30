"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ADMIN_COOKIE, checkPassword, createSessionValue, verifySessionValue } from "@/lib/auth";
import { confirmBooking, declineBooking, markCompleted, markOnTheWay, saveNotes } from "@/lib/bookings";
import { prisma } from "@/lib/db";
import { normaliseAuPhone } from "@/lib/format";

export type ActionResult = { error?: string; ok?: string };

async function requireAdmin() {
  const ok = await verifySessionValue((await cookies()).get(ADMIN_COOKIE)?.value);
  if (!ok) redirect("/admin/login");
}

export async function login(_: ActionResult, fd: FormData): Promise<ActionResult> {
  if (!(await checkPassword(String(fd.get("password") ?? "")))) return { error: "Wrong password" };
  (await cookies()).set(ADMIN_COOKIE, await createSessionValue(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 14 * 86400,
  });
  redirect("/admin");
}

export async function logout() {
  (await cookies()).delete(ADMIN_COOKIE);
  redirect("/admin/login");
}

async function run(id: string, fn: () => Promise<void>, ok: string): Promise<ActionResult> {
  await requireAdmin();
  try {
    await fn();
  } catch (e) {
    return { error: (e as Error).message };
  }
  revalidatePath(`/admin/bookings/${id}`);
  revalidatePath("/admin");
  return { ok };
}

export async function confirmAction(_: ActionResult, fd: FormData) {
  const id = String(fd.get("id"));
  const arrivalWindow = String(fd.get("arrivalWindow") ?? "").trim();
  if (!arrivalWindow) return { error: "Enter an arrival window, e.g. 12pm to 2pm" };
  const tradieId = String(fd.get("tradieId") ?? "") || null;
  return run(id, () => confirmBooking(id, { tradieId, arrivalWindow }), "Confirmed. Customer has been charged and notified.");
}

export async function declineAction(_: ActionResult, fd: FormData) {
  const id = String(fd.get("id"));
  return run(id, () => declineBooking(id, String(fd.get("reason") ?? "").trim()), "Declined. Hold released and customer notified.");
}

export async function onTheWayAction(_: ActionResult, fd: FormData) {
  const id = String(fd.get("id"));
  const eta = Number(fd.get("eta"));
  return run(id, () => markOnTheWay(id, Number.isFinite(eta) && eta > 0 ? Math.round(eta) : null), "\"On the way\" text sent.");
}

export async function completeAction(_: ActionResult, fd: FormData) {
  const id = String(fd.get("id"));
  return run(id, () => markCompleted(id), "Marked complete. Thank-you sent.");
}

export async function notesAction(_: ActionResult, fd: FormData) {
  const id = String(fd.get("id"));
  return run(id, () => saveNotes(id, String(fd.get("adminNotes") ?? "")), "Notes saved.");
}

export async function addTradie(_: ActionResult, fd: FormData): Promise<ActionResult> {
  await requireAdmin();
  const name = String(fd.get("name") ?? "").trim();
  const phone = normaliseAuPhone(String(fd.get("phone") ?? ""));
  const email = String(fd.get("email") ?? "").trim() || null;
  const tradeSlugs = fd.getAll("tradeSlugs").map(String);
  if (!name) return { error: "Enter a name" };
  if (!phone) return { error: "Enter a valid Australian mobile" };
  await prisma.tradie.create({ data: { name, phone, email, tradeSlugs } });
  revalidatePath("/admin/tradies");
  return { ok: `${name} added` };
}

export async function toggleTradie(fd: FormData) {
  await requireAdmin();
  const id = String(fd.get("id"));
  const t = await prisma.tradie.findUniqueOrThrow({ where: { id } });
  await prisma.tradie.update({ where: { id }, data: { active: !t.active } });
  revalidatePath("/admin/tradies");
}

export async function updateService(fd: FormData) {
  await requireAdmin();
  const id = String(fd.get("id"));
  const dollars = Number(fd.get("fee"));
  await prisma.service.update({
    where: { id },
    data: {
      ...(Number.isFinite(dollars) && dollars > 0 ? { calloutFeeCents: Math.round(dollars * 100) } : {}),
      active: fd.get("active") === "on",
    },
  });
  revalidatePath("/admin/services");
  revalidatePath("/");
}

export async function toggleTrade(fd: FormData) {
  await requireAdmin();
  const id = String(fd.get("id"));
  const t = await prisma.trade.findUniqueOrThrow({ where: { id } });
  await prisma.trade.update({ where: { id }, data: { active: !t.active } });
  revalidatePath("/admin/services");
  revalidatePath("/");
}
