"use client";

import Link from "next/link";
import { useActionState, useMemo, useRef, useState } from "react";
import { TradeIcon } from "@/components/TradeIcon";
import { createBooking, type BookingState } from "./actions";

type Svc = { id: string; name: string; description: string; fee: number; priceNote: string };
type TradeOpt = { id: string; name: string; icon: string; services: Svc[] };

const money = (c: number) => new Intl.NumberFormat("en-AU", { style: "currency", currency: "AUD" }).format(c / 100);
const dayLabel = (iso: string, i: number) => {
  const d = new Date(iso + "T00:00:00Z");
  const wd = new Intl.DateTimeFormat("en-AU", { timeZone: "UTC", weekday: "short" }).format(d);
  const dm = new Intl.DateTimeFormat("en-AU", { timeZone: "UTC", day: "numeric", month: "short" }).format(d);
  return { top: i === 0 ? "Today" : i === 1 ? "Tomorrow" : wd, bottom: dm };
};

const windows = [
  { v: "ASAP", label: "ASAP", sub: "Soonest available" },
  { v: "MORNING", label: "Morning", sub: "7am to 12pm" },
  { v: "AFTERNOON", label: "Afternoon", sub: "12pm to 5pm" },
  { v: "EVENING", label: "Evening", sub: "5pm to 8pm" },
];

const STEPS = ["The job", "When", "Your details", "Review"];
const stepFields: string[][] = [
  ["serviceId", "details"],
  ["preferredDate", "preferredWindow"],
  ["customerName", "phone", "email", "address", "suburb", "postcode"],
  ["agree"],
];

export function BookingForm(props: {
  trades: TradeOpt[];
  days: string[];
  today: string;
  sameDayOpen: boolean;
  cutoff: string;
  initialServiceId?: string;
}) {
  const { trades, days, today, sameDayOpen, cutoff } = props;
  const allServices = useMemo(() => trades.flatMap((t) => t.services.map((s) => ({ ...s, trade: t }))), [trades]);
  const [state, action, pending] = useActionState<BookingState, FormData>(createBooking, {});
  const [step, setStep] = useState(0);
  const [serviceId, setServiceId] = useState(allServices.some((s) => s.id === props.initialServiceId) ? props.initialServiceId! : "");
  const [date, setDate] = useState(today);
  const [win, setWin] = useState("ASAP");
  const [localErrors, setLocalErrors] = useState<Record<string, string>>({});
  const formRef = useRef<HTMLFormElement>(null);

  const errors = { ...state.errors, ...localErrors };
  const service = allServices.find((s) => s.id === serviceId);
  const sameDay = date === today && sameDayOpen;

  // Jump back to the first step with a server-side error
  const serverErrStep = state.errors ? stepFields.findIndex((f) => f.some((k) => state.errors?.[k])) : -1;
  const [seenState, setSeenState] = useState(state);
  if (state !== seenState) {
    setSeenState(state);
    if (serverErrStep >= 0) setStep(serverErrStep);
  }

  function validateStep(i: number) {
    const form = formRef.current!;
    const errs: Record<string, string> = {};
    for (const name of stepFields[i]) {
      const el = form.elements.namedItem(name) as HTMLInputElement | RadioNodeList | null;
      if (!el) continue;
      const input = el instanceof RadioNodeList ? null : el;
      const value = el instanceof RadioNodeList ? el.value : input!.type === "checkbox" ? (input!.checked ? "on" : "") : input!.value.trim();
      if (!value) errs[name] = name === "agree" ? "Please accept the terms to continue" : "Required";
      else if (name === "details" && value.length < 10) errs[name] = "Tell us a little more (at least 10 characters)";
      else if (name === "email" && !/^\S+@\S+\.\S+$/.test(value)) errs[name] = "Enter a valid email";
      else if (name === "postcode" && !/^\d{4}$/.test(value)) errs[name] = "Enter a 4-digit postcode";
      else if (name === "phone" && value.replace(/\D/g, "").length < 9) errs[name] = "Enter a valid phone number";
    }
    setLocalErrors(errs);
    return Object.keys(errs).length === 0;
  }

  function next() {
    if (validateStep(step)) {
      setStep((s) => Math.min(s + 1, STEPS.length - 1));
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  const val = (name: string) => (formRef.current?.elements.namedItem(name) as HTMLInputElement | null)?.value ?? "";

  return (
    <form
      ref={formRef}
      action={action}
      onSubmit={(e) => {
        if (step < STEPS.length - 1) {
          e.preventDefault();
          next();
        } else if (!validateStep(step)) e.preventDefault();
      }}
      className="mt-8"
      noValidate
    >
      {/* Progress */}
      <ol className="mb-6 grid grid-cols-4 gap-2">
        {STEPS.map((s, i) => (
          <li key={s}>
            <div className={`h-1.5 rounded-full ${i <= step ? "bg-brand" : "bg-line"}`} />
            <p className={`mt-2 text-xs font-semibold ${i === step ? "text-ink" : "text-muted"}`}>{s}</p>
          </li>
        ))}
      </ol>

      {state.message && <p className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{state.message}</p>}

      <div className="card p-6 sm:p-8">
        {/* STEP 1 */}
        <section className={step === 0 ? "" : "hidden"}>
          <h2 className="text-xl font-bold">What needs doing?</h2>
          <input type="hidden" name="serviceId" value={serviceId} />
          {trades.map((t) => (
            <div key={t.id} className="mt-5">
              {trades.length > 1 && (
                <p className="mb-2 flex items-center gap-2 text-sm font-bold text-muted">
                  <TradeIcon name={t.icon} className="h-4 w-4" /> {t.name}
                </p>
              )}
              <div className="grid gap-3 sm:grid-cols-2">
                {t.services.map((s) => (
                  <button
                    type="button"
                    key={s.id}
                    onClick={() => setServiceId(s.id)}
                    className={`rounded-xl border p-4 text-left transition ${serviceId === s.id ? "border-brand bg-brand/5 ring-2 ring-brand/20" : "border-line hover:border-slate-300"}`}
                  >
                    <span className="flex items-start justify-between gap-2">
                      <span className="font-bold">{s.name}</span>
                      <span className="shrink-0 text-sm font-semibold text-muted">{money(s.fee)}</span>
                    </span>
                    <span className="mt-1 block text-sm leading-snug text-muted">{s.description}</span>
                  </button>
                ))}
              </div>
            </div>
          ))}
          <FieldError msg={errors.serviceId && "Choose a service"} />
          <div className="mt-6">
            <label className="label" htmlFor="details">Describe the job</label>
            <textarea id="details" name="details" rows={4} className="input" placeholder="e.g. Safety switch keeps tripping when the kettle is on. House built in the 90s." />
            <FieldError msg={errors.details} />
          </div>
        </section>

        {/* STEP 2 */}
        <section className={step === 1 ? "" : "hidden"}>
          <h2 className="text-xl font-bold">When suits you?</h2>
          <input type="hidden" name="preferredDate" value={date} />
          <div className="mt-5 grid grid-cols-4 gap-2 sm:grid-cols-8">
            {days.map((d, i) => {
              const l = dayLabel(d, i);
              return (
                <button
                  type="button"
                  key={d}
                  onClick={() => setDate(d)}
                  className={`rounded-xl border px-2 py-3 text-center transition ${date === d ? "border-brand bg-brand text-cream" : "border-line hover:border-slate-300"}`}
                >
                  <span className="block text-xs font-bold">{l.top}</span>
                  <span className={`block text-xs ${date === d ? "text-cream/80" : "text-muted"}`}>{l.bottom}</span>
                </button>
              );
            })}
          </div>
          <div className={`mt-4 flex items-start gap-3 rounded-xl px-4 py-3 text-sm ${sameDay ? "bg-mint/40 text-ink" : "bg-surface text-muted"}`}>
            <TradeIcon name="bolt" className="mt-0.5 h-4 w-4 shrink-0" />
            {sameDay ? (
              <span><b>Same-day guarantee applies.</b> A licensed tradie will be with you today, or your call-out fee is on us.</span>
            ) : date === today ? (
              <span>It&apos;s past {cutoff}, so today isn&apos;t guaranteed, but we&apos;ll do our best. Book before {cutoff} for our same-day guarantee.</span>
            ) : (
              <span>Need it sooner? Book for today before {cutoff} and we guarantee same-day.</span>
            )}
          </div>

          <p className="label mt-6">Preferred time</p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {windows.map((w) => (
              <label key={w.v} className={`cursor-pointer rounded-xl border p-3 transition ${win === w.v ? "border-brand bg-brand/5 ring-2 ring-brand/20" : "border-line hover:border-slate-300"}`}>
                <input type="radio" name="preferredWindow" value={w.v} checked={win === w.v} onChange={() => setWin(w.v)} className="sr-only" />
                <span className="block text-sm font-bold">{w.label}</span>
                <span className="block text-xs text-muted">{w.sub}</span>
              </label>
            ))}
          </div>
          <FieldError msg={errors.preferredDate || errors.preferredWindow} />
        </section>

        {/* STEP 3 */}
        <section className={step === 2 ? "" : "hidden"}>
          <h2 className="text-xl font-bold">Where are we going?</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <Field name="customerName" label="Full name" autoComplete="name" error={errors.customerName} />
            <Field name="phone" label="Mobile" type="tel" autoComplete="tel" placeholder="04xx xxx xxx" error={errors.phone} hint="We'll text you updates" />
            <Field name="email" label="Email" type="email" autoComplete="email" error={errors.email} className="sm:col-span-2" />
            <Field name="address" label="Street address" autoComplete="street-address" error={errors.address} className="sm:col-span-2" />
            <Field name="suburb" label="Suburb" autoComplete="address-level2" error={errors.suburb} />
            <Field name="postcode" label="Postcode" inputMode="numeric" maxLength={4} autoComplete="postal-code" error={errors.postcode} />
            <div className="sm:col-span-2">
              <label className="label" htmlFor="accessNotes">Access notes <span className="font-normal text-muted">(optional)</span></label>
              <input id="accessNotes" name="accessNotes" className="input" placeholder="Gate code, parking, pets, etc." />
            </div>
          </div>
        </section>

        {/* STEP 4 */}
        <section className={step === 3 ? "" : "hidden"}>
          <h2 className="text-xl font-bold">Check and confirm</h2>
          {step === 3 && service && (
            <dl className="mt-5 divide-y divide-line rounded-xl border border-line text-sm">
              <Row k="Service" v={`${service.trade.name}: ${service.name}`} />
              <Row k="When" v={`${dayLabel(date, days.indexOf(date)).top}, ${dayLabel(date, days.indexOf(date)).bottom} · ${windows.find((w) => w.v === win)?.label}`} />
              <Row k="Address" v={`${val("address")}, ${val("suburb")} ${val("postcode")}`} />
              <Row k="Contact" v={`${val("customerName")} · ${val("phone")}`} />
            </dl>
          )}
          {service && (
            <div className="mt-5 rounded-xl border-2 border-ink bg-ink p-5 text-cream">
              <div className="flex items-baseline justify-between">
                <span className="font-bold">Call-out fee</span>
                <span className="text-2xl font-extrabold">{money(service.fee)}</span>
              </div>
              <p className="mt-1 text-xs text-cream/60">Incl. GST. {service.priceNote}</p>
              <p className="mt-3 text-sm text-cream/90">
                We&apos;ll place a <b>hold</b> on your card now. You&apos;re only charged once we confirm your job, and the hold is released if we can&apos;t take it.
              </p>
            </div>
          )}
          {sameDay && (
            <p className="mt-4 flex items-center gap-2 rounded-xl bg-mint/40 px-4 py-3 text-sm font-semibold">
              <TradeIcon name="bolt" className="h-4 w-4" /> Covered by our same-day guarantee
            </p>
          )}
          <label className="mt-5 flex items-start gap-3 text-sm">
            <input type="checkbox" name="agree" onChange={() => setLocalErrors({})} className="mt-0.5 h-5 w-5 rounded border-line accent-brand" />
            <span>
              I agree to the <Link href="/terms" target="_blank" className="font-semibold text-brand underline">terms and guarantee conditions</Link> and to receive booking updates by SMS and email.
            </span>
          </label>
          <FieldError msg={errors.agree} />
        </section>

        {/* NAV */}
        <div className="mt-8 flex items-center justify-between gap-3 border-t border-line pt-6">
          {step > 0 ? (
            <button type="button" className="btn-ghost" onClick={() => { setLocalErrors({}); setStep((s) => s - 1); }}>
              Back
            </button>
          ) : (
            <span />
          )}
          {step < STEPS.length - 1 ? (
            <button key="next" type="button" className="btn-primary" onClick={next}>Continue</button>
          ) : (
            <button key="submit" type="submit" className="btn-primary" disabled={pending}>
              {pending ? "Sending..." : "Request job & continue to payment"}
            </button>
          )}
        </div>
      </div>
      <p className="mt-4 text-center text-xs text-muted">🔒 Payments are processed securely by Stripe. We never see your card details.</p>
    </form>
  );
}

function Field({ name, label, error, hint, className = "", ...rest }: { name: string; label: string; error?: string; hint?: string; className?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div className={className}>
      <label className="label" htmlFor={name}>{label}</label>
      <input id={name} name={name} className={`input ${error ? "border-red-400" : ""}`} {...rest} />
      {hint && !error && <p className="mt-1 text-xs text-muted">{hint}</p>}
      <FieldError msg={error} />
    </div>
  );
}

function FieldError({ msg }: { msg?: string }) {
  return msg ? <p className="mt-1.5 text-sm font-medium text-red-600">{msg}</p> : null;
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex gap-4 px-4 py-3">
      <dt className="w-24 shrink-0 text-muted">{k}</dt>
      <dd className="font-semibold">{v}</dd>
    </div>
  );
}
