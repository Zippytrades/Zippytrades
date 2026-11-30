import type { Metadata } from "next";
import { brand } from "@/lib/brand";

export const metadata: Metadata = { title: "Privacy" };

// DRAFT: have this reviewed before launch.
export default function Privacy() {
  return (
    <div className="container-x max-w-3xl py-14">
      <h1 className="text-3xl font-extrabold tracking-tight">Privacy</h1>
      <div className="mt-8 space-y-5 leading-relaxed text-slate-700">
        <p>
          We collect your name, contact details, address and job details so we can arrange and complete your job, send you booking updates by SMS and email, and
          meet our legal obligations. We share these details only with the tradie assigned to your job and with service providers that help us run our business
          (payments by Stripe, email by Resend, SMS by Twilio).
        </p>
        <p>We never see or store your full card details. Payments are handled by Stripe.</p>
        <p>
          You can ask to see or correct the information we hold about you at any time by emailing {brand.email}. We handle personal information in line with the
          Australian Privacy Principles.
        </p>
      </div>
    </div>
  );
}
