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
      <section className="relative overflow-hidden border-b-[1.5px] border-ink bg-pink">
        <Sparkle className="absolute left-[6%] top-10 h-7 w-7" />
        <Sparkle className="absolute right-[44%] top-24 hidden h-5 w-5 md:block" />
        <Sparkle className="absolute bottom-12 right-[8%] h-6 w-6" />
        <div className="container-x relative grid items-center gap-12 py-14 md:grid-cols-[1.15fr_1fr] md:py-20">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border-2 border-ink bg-mint px-4 py-1.5 text-xs font-black uppercase tracking-widest text-ink">
              ★ Same-day guarantee
            </span>
            <h1 className="mt-6 text-4xl font-black leading-[1.02] tracking-tight text-ink sm:text-5xl lg:text-6xl">
              Friendly tradies,
              <span className="retro-shadow mt-1 block font-script text-[1.25em] font-normal leading-[1.05] text-cream">there in a zip!</span>
            </h1>
            <p className="mt-5 max-w-xl text-lg font-semibold leading-relaxed text-ink/80">
              Book a licensed electrician online in two minutes. Request before {cutoff} and we&apos;ll be at your door the same day, or your call-out fee is on us.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/book" className="btn-primary px-8 py-4 text-lg">Book a tradie</Link>
              <a href={`tel:${brand.phone.replace(/\s/g, "")}`} className="btn-ghost px-8 py-4 text-lg">
                Call {brand.phone}
              </a>
            </div>
            <ul className="mt-8 grid gap-2 text-sm font-bold text-ink sm:grid-cols-3">
              {["Licensed & insured", Number.isFinite(fromFee) ? `${money(fromFee)} upfront call-out` : "Upfront call-out fee", "Only charged once confirmed"].map((t) => (
                <li key={t} className="flex items-center gap-2">
                  <span className="grid h-5 w-5 place-items-center rounded-full bg-cream"><Check /></span> {t}
                </li>
              ))}
            </ul>
          </div>

          {/* Phone mock: shows the SMS experience */}
          <div className="relative mx-auto w-full max-w-sm">
            <div className="rotate-[1.5deg] rounded-[2.2rem] border-2 border-ink bg-ink p-3 shadow-[8px_8px_0_var(--brand)]">
              <div className="rounded-[1.7rem] bg-cream p-5 text-ink">
                <div className="flex items-center justify-center gap-2">
                  <LogoMark className="h-7 w-7 text-[15px]" />
                  <p className="text-xs font-bold text-muted">Zippy Trades</p>
                </div>
                <div className="mt-4 space-y-3 text-sm">
                  <Bubble time="9:02am">Thanks Sarah, we&apos;ve got your request. We&apos;ll text you as soon as your tradie is confirmed.</Bubble>
                  <Bubble time="9:14am">Confirmed! Dave will be with you today, 12pm to 2pm.</Bubble>
                  <Bubble time="12:21pm" highlight>
                    Dave is on the way and should arrive in about 15 minutes 🚐
                  </Bubble>
                </div>
              </div>
            </div>
            <p className="mt-4 text-center text-xs font-semibold text-ink/70">Example messages. You&apos;ll get a text at every step.</p>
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
                  className="card group flex flex-col p-6 transition hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[5px_5px_0_var(--pink)]"
                >
                  <span className="grid h-11 w-11 place-items-center rounded-xl border-[1.5px] border-ink bg-pink text-ink">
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
      <section id="how" className="scroll-mt-20 border-y-[1.5px] border-ink bg-cream py-20">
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
                <span className="grid h-10 w-10 place-items-center rounded-full border-2 border-ink bg-mint text-sm font-black text-ink">{i + 1}</span>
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
          <div className="relative overflow-hidden rounded-3xl border-2 border-ink bg-brand p-8 text-cream shadow-[8px_8px_0_var(--ink)] sm:p-12">
            <Sparkle className="absolute right-10 top-10 h-10 w-10" />
            <Sparkle className="absolute bottom-10 right-32 h-6 w-6" />
            <div className="relative max-w-2xl">
              <span className="inline-block rounded-full border-2 border-ink bg-mint px-3 py-1 text-xs font-black uppercase tracking-widest text-ink">Our promise</span>
              <h2 className="mt-4 text-3xl font-black tracking-tight sm:text-4xl">
                The <span className="retro-shadow font-script text-[1.3em] font-normal">Zippy</span> same-day guarantee
              </h2>
              <p className="mt-4 text-lg font-semibold leading-relaxed text-cream/90">
                Book before {cutoff} on any day and we&apos;ll get a licensed electrician to you that same day. If we don&apos;t, your call-out fee is on us.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/book" className="btn-accent px-6 py-3.5">Book same-day</Link>
                <Link href="/terms#guarantee" className="btn-ghost px-6 py-3.5">Guarantee terms</Link>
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
              <span className="mt-1 grid h-8 w-8 shrink-0 place-items-center rounded-full border-2 border-ink bg-mint text-ink"><Check /></span>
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
        <section className="border-y-[1.5px] border-ink bg-cream py-16">
          <div className="container-x">
            <SectionHead eyebrow="Coming soon" title="More trades on the way" />
            <div className="mt-10 grid gap-4 sm:grid-cols-3">
              {soon.map((t) => (
                <div key={t.id} className="card flex items-center gap-4 p-5 opacity-90">
                  <span className="grid h-11 w-11 place-items-center rounded-xl border-[1.5px] border-ink bg-mint text-ink"><TradeIcon name={t.icon} /></span>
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
          <div className="mt-10 divide-y divide-line overflow-hidden rounded-2xl border-[1.5px] border-ink bg-white">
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
                  <span className="text-2xl font-black text-brand transition group-open:rotate-45">+</span>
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
          <div className="flex flex-col items-start justify-between gap-6 rounded-3xl border-2 border-ink bg-ink p-8 text-cream sm:flex-row sm:items-center sm:p-10">
            <div>
              <h2 className="text-2xl font-black sm:text-3xl">Something not working? <span className="font-script text-[1.25em] font-normal text-pink">We&apos;ll be there in a zip.</span></h2>
              <p className="mt-2 text-cream/70">Book in 2 minutes. Only charged once we confirm.</p>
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
      <p className="font-script text-2xl text-brand">{eyebrow}</p>
      <h2 className="mt-1 text-3xl font-black tracking-tight sm:text-4xl">{title}</h2>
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
      <div className={`max-w-[90%] rounded-2xl rounded-bl-md px-4 py-2.5 leading-snug ${highlight ? "bg-brand text-cream" : "border border-line bg-white"}`}>{children}</div>
      <p className="mt-1 pl-1 text-[11px] text-muted">{time}</p>
    </div>
  );
}

function Sparkle({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" className={`pointer-events-none ${className}`} aria-hidden>
      <path d="M10 0c.8 5 4.2 9.2 10 10-5.8.8-9.2 5-10 10-.8-5-4.2-9.2-10-10 5.8-.8 9.2-5 10-10Z" fill="var(--mint)" stroke="var(--ink)" strokeWidth="0.8" />
    </svg>
  );
}
