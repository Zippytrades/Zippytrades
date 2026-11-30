import Link from "next/link";
import { LogoMark } from "@/components/Logo";
import { TradeIcon } from "@/components/TradeIcon";
import { brand } from "@/lib/brand";
import { prisma } from "@/lib/db";
import { money } from "@/lib/format";
import { cutoffLabel } from "@/lib/time";

export const dynamic = "force-dynamic";

export default async function Home() {
  const trades = await prisma.trade.findMany({
    orderBy: { sortOrder: "asc" },
    include: { services: { where: { active: true }, orderBy: { sortOrder: "asc" } } },
  });
  const live = trades.filter((t) => t.active);
  const soon = trades.filter((t) => !t.active);
  const fromFee = Math.min(...live.flatMap((t) => t.services.map((s) => s.calloutFeeCents)), Infinity);
  const cutoff = cutoffLabel();

  return (
    <>
      {/* HERO */}
      <section className="relative overflow-hidden bg-ink text-white">
        <Chevrons className="absolute bottom-10 right-[46%] hidden h-16 opacity-30 lg:block" />
        <div className="pointer-events-none absolute -right-48 -top-48 h-[560px] w-[560px] rounded-full bg-brand/40 blur-3xl" />
        <div className="container-x relative grid items-center gap-12 py-16 md:grid-cols-[1.15fr_1fr] md:py-24">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-sky/15 px-3.5 py-1.5 font-display text-xs font-bold uppercase tracking-widest text-sky ring-1 ring-sky/40">
              <Arrow className="h-3 w-3" /> Same-day guarantee
            </span>
            <h1 className="mt-6 font-display text-4xl font-bold leading-[1.04] tracking-tight sm:text-5xl lg:text-6xl">
              Friendly tradies,
              <span className="block text-sky">there in a zip.</span>
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-white/75">
              Book a licensed electrician online in two minutes. Request before {cutoff} and we&apos;ll be at your door the same day, or your call-out fee is on us.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/book" className="btn-accent px-8 py-4 text-lg">Book a tradie <Arrow className="h-4 w-4" /></Link>
              <a href={`tel:${brand.phone.replace(/\s/g, "")}`} className="btn-outline-light px-8 py-4 text-lg">
                Call {brand.phone}
              </a>
            </div>
            <ul className="mt-8 grid gap-2 text-sm text-white/80 sm:grid-cols-3">
              {["Licensed & insured", Number.isFinite(fromFee) ? `${money(fromFee)} upfront call-out` : "Upfront call-out fee", "Only charged once confirmed"].map((t) => (
                <li key={t} className="flex items-center gap-2">
                  <span className="text-sky"><Check /></span> {t}
                </li>
              ))}
            </ul>
          </div>

          {/* Phone mock: shows the SMS experience */}
          <div className="relative mx-auto w-full max-w-sm">
            <div className="rounded-[2.2rem] border border-white/15 bg-white/5 p-3 shadow-2xl backdrop-blur">
              <div className="rounded-[1.7rem] bg-white p-5 text-ink">
                <div className="flex items-center justify-center gap-2">
                  <LogoMark className="h-7 w-7" />
                  <p className="text-xs font-semibold text-muted">Zippy Trades</p>
                </div>
                <div className="mt-4 space-y-3 text-sm">
                  <Bubble time="9:02am">Thanks Sarah, we&apos;ve got your request. We&apos;ll text you as soon as your tradie is confirmed.</Bubble>
                  <Bubble time="9:14am">Confirmed! Dave will be with you today, 12pm to 2pm.</Bubble>
                  <Bubble time="12:21pm" highlight>
                    Dave is on the way and should arrive in about 15 minutes.
                  </Bubble>
                </div>
              </div>
            </div>
            <p className="mt-4 text-center text-xs text-white/50">Example messages. You&apos;ll get a text at every step.</p>
          </div>
        </div>
      </section>

      {/* SERVICES */}
      <section id="services" className="scroll-mt-20 py-20">
        <div className="container-x">
          <SectionHead eyebrow="What we fix" title="Electrical jobs, big and small" />
          {live.map((trade) => (
            <div key={trade.id} className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {trade.services.map((s) => (
                <Link
                  key={s.id}
                  href={`/book?service=${s.id}`}
                  className="card group flex flex-col p-6 transition hover:-translate-y-0.5 hover:border-brand hover:shadow-lg"
                >
                  <span className="grid h-11 w-11 place-items-center rounded-xl bg-ice text-brand">
                    <TradeIcon name={trade.icon} />
                  </span>
                  <h3 className="mt-4 text-lg font-bold">{s.name}</h3>
                  <p className="mt-1.5 flex-1 text-sm leading-relaxed text-muted">{s.description}</p>
                  <div className="mt-5 flex items-center justify-between text-sm">
                    <span className="font-semibold text-ink">{money(s.calloutFeeCents)} call-out</span>
                    <span className="font-bold text-brand group-hover:underline">Book →</span>
                  </div>
                </Link>
              ))}
            </div>
          ))}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how" className="scroll-mt-20 bg-ice py-20">
        <div className="container-x">
          <SectionHead eyebrow="How it works" title="Booked in 2 minutes. Fixed today." />
          <ol className="mt-12 grid gap-6 md:grid-cols-4">
            {[
              ["Request a job", "Tell us what needs fixing, where you are and when suits."],
              ["Hold, not charge", "We place a hold for the call-out fee. You're only charged once we confirm."],
              ["We confirm fast", "We match you with a licensed local tradie and text you an arrival window."],
              ["Track your tradie", "Get a text when they're on the way, then sit back while it's sorted."],
            ].map(([t, d], i) => (
              <li key={t} className="card relative p-6">
                <span className="grid h-10 w-10 place-items-center rounded-full bg-ink font-display text-sm font-bold text-sky">{i + 1}</span>
                <h3 className="mt-4 text-lg font-bold">{t}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">{d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* GUARANTEE */}
      <section id="guarantee" className="scroll-mt-20 py-20">
        <div className="container-x">
          <div className="relative overflow-hidden rounded-3xl bg-sky p-8 text-ink sm:p-12">
            <Chevrons className="absolute -right-4 top-1/2 h-40 -translate-y-1/2 opacity-25" color="var(--ink)" />
            <div className="relative max-w-2xl">
              <span className="font-display text-sm font-bold uppercase tracking-widest text-ink/70">Our promise</span>
              <h2 className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-4xl">The Zippy same-day guarantee</h2>
              <p className="mt-4 text-lg leading-relaxed text-ink/80">
                Book before {cutoff} on any day and we&apos;ll get a licensed electrician to you that same day. If we don&apos;t, your call-out fee is on us.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/book" className="btn bg-ink px-6 py-3.5 text-white hover:bg-ink/90">Book same-day <Arrow className="h-4 w-4" /></Link>
                <Link href="/terms#guarantee" className="btn border border-ink/20 px-6 py-3.5 text-ink hover:bg-white/30">Guarantee terms</Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* WHY */}
      <section className="pb-20">
        <div className="container-x grid gap-6 md:grid-cols-3">
          {[
            ["Licensed & insured", "Every job is done by a fully licensed electrician with public liability insurance."],
            ["Upfront pricing", "Clear call-out fee before you book. Anything extra is quoted on site before work starts."],
            ["Kept in the loop", "Texts and emails at every step, from confirmation to 'on the way' to job done."],
          ].map(([t, d]) => (
            <div key={t} className="flex gap-4">
              <span className="mt-1 grid h-8 w-8 shrink-0 place-items-center rounded-full bg-sky/20 text-brand"><Check /></span>
              <div>
                <h3 className="font-bold">{t}</h3>
                <p className="mt-1 text-sm leading-relaxed text-muted">{d}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* MORE TRADES */}
      {soon.length > 0 && (
        <section className="bg-ice py-16">
          <div className="container-x">
            <SectionHead eyebrow="Coming soon" title="More trades on the way" />
            <div className="mt-10 grid gap-4 sm:grid-cols-3">
              {soon.map((t) => (
                <div key={t.id} className="card flex items-center gap-4 p-5 opacity-90">
                  <span className="grid h-11 w-11 place-items-center rounded-xl bg-ice text-brand"><TradeIcon name={t.icon} /></span>
                  <div>
                    <p className="font-bold">{t.name}</p>
                    <p className="text-sm text-muted">{t.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* FAQ */}
      <section id="faq" className="scroll-mt-20 py-20">
        <div className="container-x max-w-3xl">
          <SectionHead eyebrow="FAQ" title="Good questions" />
          <div className="mt-10 divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white">
            {[
              ["When am I charged?", "When you book we place a hold on your card for the call-out fee. We only charge it once we confirm your job. If we can't take the job, the hold is released and you pay nothing."],
              ["What does the call-out fee include?", "The tradie's travel to you and the first 30 minutes of labour. If the job needs more time or parts, your tradie will quote it on site before starting."],
              [`How does the same-day guarantee work?`, `Request a job for today before ${cutoff} and we'll have a licensed electrician to you the same day. If we don't, your call-out fee is on us. See our terms for the details.`],
              ["What areas do you cover?", `We currently cover ${brand.serviceArea}. Pop your suburb in when booking and we'll let you know straight away if we can't reach you.`],
              ["Are your electricians licensed?", "Yes. Every job is completed by a licensed and insured electrician."],
            ].map(([q, a]) => (
              <details key={q} className="group p-5 [&_summary::-webkit-details-marker]:hidden">
                <summary className="flex cursor-pointer items-center justify-between gap-4 font-bold">
                  {q}
                  <span className="text-2xl font-bold text-brand transition group-open:rotate-45">+</span>
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-muted">{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="pb-20">
        <div className="container-x">
          <div className="flex flex-col items-start justify-between gap-6 rounded-3xl bg-ink p-8 text-white sm:flex-row sm:items-center sm:p-10">
            <div>
              <h2 className="font-display text-2xl font-bold sm:text-3xl">Something not working? <span className="text-sky">We&apos;ll be there in a zip.</span></h2>
              <p className="mt-2 text-white/70">Book in 2 minutes. Only charged once we confirm.</p>
            </div>
            <Link href="/book" className="btn-accent shrink-0 px-8 py-4 text-lg">Book now</Link>
          </div>
        </div>
      </section>
    </>
  );
}

function SectionHead({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <div className="max-w-2xl">
      <p className="flex items-center gap-2 font-display text-sm font-bold uppercase tracking-widest text-brand"><Arrow className="h-3.5 w-3.5" />{eyebrow}</p>
      <h2 className="mt-2 font-display text-3xl font-bold tracking-tight sm:text-4xl">{title}</h2>
    </div>
  );
}

function Check() {
  return (
    <svg viewBox="0 0 20 20" className="h-4 w-4 shrink-0" fill="currentColor" aria-hidden>
      <path d="M7.6 13.6 4.2 10.2l-1.4 1.4 4.8 4.8 9.6-9.6-1.4-1.4-8.2 8.2Z" />
    </svg>
  );
}

function Bubble({ children, time, highlight }: { children: React.ReactNode; time: string; highlight?: boolean }) {
  return (
    <div>
      <div className={`max-w-[90%] rounded-2xl rounded-bl-md px-4 py-2.5 leading-snug ${highlight ? "bg-brand text-white" : "bg-ice"}`}>{children}</div>
      <p className="mt-1 pl-1 text-[11px] text-muted">{time}</p>
    </div>
  );
}

function Arrow({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" className={className} fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M2 8h11M9 3.5 13.5 8 9 12.5" />
    </svg>
  );
}

function Chevrons({ className = "", color = "var(--sky)" }: { className?: string; color?: string }) {
  return (
    <svg viewBox="0 0 120 60" className={`pointer-events-none ${className}`} aria-hidden>
      {[0, 34, 68].map((x, i) => (
        <path key={x} d={`M${x + 6} 8l22 22-22 22`} fill="none" stroke={color} strokeOpacity={0.45 + i * 0.25} strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
      ))}
    </svg>
  );
}
