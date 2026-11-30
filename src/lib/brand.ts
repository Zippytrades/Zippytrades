/**
 * All brand details live here. When the final logo/colours are ready,
 * update this file, the CSS variables in src/app/globals.css, and
 * src/components/Logo.tsx.
 */
export const brand = {
  name: "Zippy Trades",
  shortName: "Zippy",
  tagline: "Same-day trades, sorted.",
  city: "Brisbane",
  serviceArea: "Brisbane and surrounds",
  phone: process.env.NEXT_PUBLIC_BUSINESS_PHONE || "1300 000 000",
  email: process.env.NEXT_PUBLIC_BUSINESS_EMAIL || "hello@zippytrades.com.au",
  abn: process.env.NEXT_PUBLIC_ABN || "ABN to be added",
  licence: process.env.NEXT_PUBLIC_LICENCE || "QLD Electrical Contractor Licence to be added",
};
