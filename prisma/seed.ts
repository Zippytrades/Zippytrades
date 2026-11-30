import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// Placeholder prices. Review before launch (all amounts include GST).
const trades = [
  {
    slug: "electrical",
    name: "Electrical",
    tagline: "Licensed electricians, at your door today",
    description:
      "Fault finding, power points, lighting, fans, smoke alarms and switchboards, done by fully licensed and insured electricians.",
    icon: "bolt",
    active: true,
    sortOrder: 1,
    services: [
      { slug: "fault-finding", name: "Fault finding & repairs", description: "Power out, tripping safety switch, or something not working? We'll find it and fix it.", calloutFeeCents: 9900, priceNote: "Includes call-out and first 30 mins labour. Parts and extra time quoted on site before any work." },
      { slug: "power-points", name: "Power points & switches", description: "New, moved or replaced power points, USB outlets and switches.", calloutFeeCents: 9900, priceNote: "Includes call-out and first 30 mins labour." },
      { slug: "lighting", name: "Lighting installation", description: "Downlights, pendants, outdoor and sensor lights installed or replaced.", calloutFeeCents: 9900, priceNote: "Includes call-out and first 30 mins labour." },
      { slug: "ceiling-fans", name: "Ceiling fans", description: "Supply-and-install or install-only ceiling fans, with or without lights.", calloutFeeCents: 9900, priceNote: "Includes call-out and first 30 mins labour." },
      { slug: "smoke-alarms", name: "Smoke alarms", description: "Compliant smoke alarms installed, tested and certified to current standards.", calloutFeeCents: 9900, priceNote: "Includes call-out and first 30 mins labour." },
      { slug: "switchboard", name: "Switchboard & safety switch", description: "Safety switch installs, switchboard inspections and upgrades.", calloutFeeCents: 9900, priceNote: "Includes call-out and inspection. Upgrades quoted on site." },
      { slug: "emergency", name: "Urgent electrical", description: "Sparking, burning smell, or no power at all. We prioritise these jobs.", calloutFeeCents: 14900, priceNote: "Priority call-out and first 30 mins labour." },
    ],
  },
  {
    slug: "plumbing",
    name: "Plumbing",
    tagline: "Coming soon",
    description: "Leaks, blocked drains, hot water and taps. Licensed plumbers joining Zippy Trades soon.",
    icon: "droplet",
    active: false,
    sortOrder: 2,
    services: [],
  },
  {
    slug: "air-conditioning",
    name: "Air conditioning",
    tagline: "Coming soon",
    description: "Split system installs, servicing and repairs.",
    icon: "snowflake",
    active: false,
    sortOrder: 3,
    services: [],
  },
  {
    slug: "handyman",
    name: "Handyman",
    tagline: "Coming soon",
    description: "Odd jobs, repairs and installs around the home.",
    icon: "hammer",
    active: false,
    sortOrder: 4,
    services: [],
  },
];

async function main() {
  for (const { services, ...t } of trades) {
    // Only creates missing rows, so edits made in /admin are never overwritten on deploy.
    const trade = await prisma.trade.upsert({ where: { slug: t.slug }, update: {}, create: t });
    let i = 0;
    for (const s of services) {
      await prisma.service.upsert({
        where: { tradeId_slug: { tradeId: trade.id, slug: s.slug } },
        update: {},
        create: { ...s, sortOrder: i, tradeId: trade.id },
      });
      i++;
    }
  }
  console.log("Seeded trades and services");
}

main().finally(() => prisma.$disconnect());
