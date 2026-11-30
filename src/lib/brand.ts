import { location } from "./location";

/**
 * Brand details. Colours live in src/app/globals.css (and src/lib/emailLayout.ts for emails),
 * the logo in src/components/Logo.tsx, the favicon in src/app/icon.svg.
 */
export const brand = {
  name: "Zippy Trades",
  shortName: "Zippy",
  tagline: "Friendly tradies, there in a zip.",
  city: location.city,
  state: location.state,
  stateName: location.stateName,
  serviceArea: `${location.city} and surrounds`,
  phone: process.env.NEXT_PUBLIC_BUSINESS_PHONE || "1300 000 000",
  email: process.env.NEXT_PUBLIC_BUSINESS_EMAIL || "hello@zippytrades.com.au",
  abn: process.env.NEXT_PUBLIC_ABN || "ABN to be added",
  licence: process.env.NEXT_PUBLIC_LICENCE || `${location.state} Electrical Contractor Licence to be added`,
};
