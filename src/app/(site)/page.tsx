import Link from "next/link";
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
        <div className="pointer-events-none absolute -right-40 -top-40 h-[520px] w-[520px] rounded-full bg-brand/40 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-52 left-1/3 h-[420px] w-[420px] rounded-full bg-accent/10 blur-3xl" />
        <div className="container-x relative grid items-center gap-12 py-16 md:grid-cols-[1.15fr_1fr] md:py-24">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-accent px-3.5 py-1.5 text-xs font-extrabold uppercase tracking-wide text-ink">
              <TradeIcon name="bolt" className="h-3.5 w-3.5" /> Same-day guarantee
            </span>
            <h1 className="mt-5 text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
              A licensed electrician at your door. <span className="text-accent">Today.</span>
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-slate-300">
              Book online in two minutes. Request before {cutoff} and we&apos;ll have a licensed {brand.city} sparky with you the same day, or your call-out fee is on us.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/book" className="btn-accent px-7 py-4 text-lg">Book a sparky</Link>
              <a href={`tel:${brand.phone.replace(/\s/g, "")}`} className="btn border border-white/20 px-7 py-4 text-lg text-white hover:bg-white/10">
                Call {brand.phone}
              </a>
            </div>
            <ul className="mt-8 grid gap-2 text-sm text-slate-300 sm:grid-cols-3">
              {["Licensed & insured", Number.isFinite(fromFee) ? `${money(fromFee)} upfront call-out` : "Upfront call-out fee", "Only charged once confirmed"].map((t) => (
                <li key={t} className="flex items-center gap-2">
                  <Check /> {t}
                </li>
              ))}
            </ul>
          </div>

          {/* Phone mock: shows the SMS experience */}
          <div className="relative mx-auto w-full max-w-sm">
            <div className="rounded-[2.2rem] border border-white/15 bg-white/5 p-3 shadow-2xl backdrop-blur">
              <div className="rounded-[1.7rem] bg-white p-5 text-ink">
                <p className="text-center text-xs font-semibold text-muted">Messages · {brand.name}</p>
                <div className="mt-4 space-y-3 text-sm">
                  <Bubble time="9:02am">Thanks Sarah, we&apos;ve got your request. We&apos;ll text you as soon as your tradie is confirmed.</Bubble>
                  <Bubble time="9:14am">Confirmed! Your electrician will be with you today, 12pm to 2pm.</Bubble>
                  <Bubble time="12:21pm" highlight>
                    ⚡ Your electrician is on the way and should arrive in about 15 minutes.
                  </Bubble>
                </div>
              </div>
            </div>
            <p className="mt-3 text-center text-xs text-slate-400">Example messages. You&apos;ll get a text at every step.</p>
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
                  <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand/10 text-brand">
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
      <section id="how" className="scroll-mt-20 bg-surface py-20">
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
                <span className="grid h-10 w-10 place-items-center rounded-full bg-ink text-sm font-extrabold text-accent">{i + 1}</span>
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
          <div className="relative overflow-hidden rounded-3xl bg-brand p-8 text-white sm:p-12">
            <div className="pointer-events-none absolute -right-10 -top-10 text-[16rem] leading-none text-white/10">⚡</div>
            <div className="relative max-w-2xl">
              <span className="text-sm font-extrabold uppercase tracking-wider text-accent">Our promise</span>
              <h2 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">The Zippy same-day guarantee</h2>
              <p className="mt-4 text-lg leading-relaxed text-blue-100">
                Book before {cutoff} on any day and we&apos;ll get a licensed electrician to you that same day. If we don&apos;t, your call-out fee is on us.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/book" className="btn-accent px-6 py-3.5">Book same-day</Link>
                <Link href="/terms#guarantee" className="btn border border-white/30 px-6 py-3.5 text-white hover:bg-white/10">Guarantee terms</Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* WHY */}
      <section className="pb-20">
        <div className="container-x grid gap-6 md:grid-cols-3">
          {[
            ["Licensed & insured", "Every job is done by a fully licensed Queensland electrician with public liability insurance."],
            ["Upfront pricing", "Clear call-out fee before you book. Anything extra is quoted on site before work starts."],
            ["Kept in the loop", "Texts and emails at every step, from confirmation to 'on the way' to job done."],
          ].map(([t, d]) => (
            <div key={t} className="flex gap-4">
              <span className="mt-1 grid h-8 w-8 shrink-0 place-items-center rounded-full bg-accent text-ink"><Check /></span>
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
        <section className="bg-surface py-16">
          <div className="container-x">
            <SectionHead eyebrow="Coming soon" title="More trades on the way" />
            <div className="mt-10 grid gap-4 sm:grid-cols-3">
              {soon.map((t) => (
                <div key={t.id} className="card flex items-center gap-4 p-5 opacity-90">
                  <span className="grid h-11 w-11 place-items-center rounded-xl bg-ink/5 text-ink"><TradeIcon name={t.icon} /></span>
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
          <div className="mt-10 divide-y divide-line rounded-2xl border border-line">
            {[
              ["When am I charged?", "When you book we place a hold on your card for the call-out fee. We only charge it once we confirm your job. If we can't take the job, the hold is released and you pay nothing."],
              ["What does the call-out fee include?", "The tradie's travel to you and the first 30 minutes of labour. If the job needs more time or parts, your tradie will quote it on site before starting."],
              [`How does the same-day guarantee work?`, `Request a job for today before ${cutoff} and we'll have a licensed electrician to you the same day. If we don't, your call-out fee is on us. See our terms for the details.`],
              ["What areas do you cover?", `We currently cover ${brand.serviceArea}. Pop your suburb in when booking and we'll let you know straight away if we can't reach you.`],
              ["Are your electricians licensed?", "Yes. Every job is completed by a licensed and insured Queensland electrician."],
            ].map(([q, a]) => (
              <details key={q} className="group p-5 [&_summary::-webkit-details-marker]:hidden">
                <summary className="flex cursor-pointer items-center justify-between gap-4 font-bold">
                  {q}
                  <span className="text-xl text-brand transition group-open:rotate-45">+</span>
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
              <h2 className="text-2xl font-extrabold sm:text-3xl">Something not working? Let&apos;s fix it today.</h2>
              <p className="mt-2 text-slate-300">Book in 2 minutes. Only charged once we confirm.</p>
            </div>
            <Link href="/book" className="btn-accent shrink-0 px-7 py-4 text-lg">Book now</Link>
          </div>
        </div>
      </section>
    </>
  );
}

function SectionHead({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <div className="max-w-2xl">
      <p className="text-sm font-extrabold uppercase tracking-wider text-brand">{eyebrow}</p>
      <h2 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">{title}</h2>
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
      <div className={`max-w-[90%] rounded-2xl rounded-bl-md px-4 py-2.5 leading-snug ${highlight ? "bg-brand text-white" : "bg-surface"}`}>{children}</div>
      <p className="mt-1 pl-1 text-[11px] text-muted">{time}</p>
    </div>
  );
}
