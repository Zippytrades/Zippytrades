import { brand } from "./brand";
import { escapeHtml } from "./format";
import { config } from "./config";

// Keep in sync with globals.css
const CORAL = "#F07167";
const CREAM = "#F7F5F0";
const FOREST = "#17423D";
const INK = "#1E2422"; // Charcoal

export type Row = [label: string, value: string];

export function emailLayout(opts: {
  preheader: string;
  heading: string;
  paragraphs: string[]; // plain text, escaped here
  rows?: Row[];
  cta?: { label: string; url: string };
  footerNote?: string;
}) {
  const p = opts.paragraphs.map((t) => `<p style="margin:0 0 14px;font-size:16px;line-height:1.55;color:#3b4542">${escapeHtml(t)}</p>`).join("");
  const rows = opts.rows?.length
    ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:8px 0 20px;border:1px solid #e2ded4;border-radius:10px;border-collapse:separate">${opts.rows
        .map(
          ([k, v], i) =>
            `<tr><td style="padding:10px 14px;font-size:13px;color:#5d6b67;width:38%;${i ? "border-top:1px solid #e2ded4;" : ""}">${escapeHtml(k)}</td><td style="padding:10px 14px;font-size:14px;color:${INK};font-weight:600;${i ? "border-top:1px solid #e2ded4;" : ""}">${escapeHtml(v)}</td></tr>`,
        )
        .join("")}</table>`
    : "";
  const cta = opts.cta
    ? `<p style="margin:8px 0 22px"><a href="${escapeHtml(opts.cta.url)}" style="display:inline-block;background:${CORAL};color:${INK};text-decoration:none;font-weight:700;padding:13px 24px;border-radius:10px;font-size:15px">${escapeHtml(opts.cta.label)}</a></p>`
    : "";
  return `<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><meta charset="utf-8"></head>
<body style="margin:0;background:${CREAM};font-family:-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif">
<span style="display:none;max-height:0;overflow:hidden">${escapeHtml(opts.preheader)}</span>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:28px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#fff;border-radius:16px;overflow:hidden">
<tr><td align="center" style="background:${FOREST};padding:22px 26px;border-bottom:4px solid ${CORAL}"><img src="${config.siteUrl}/email-logo.png" width="150" alt="${escapeHtml(brand.name)}" style="display:block;border:0;max-width:150px;height:auto;color:#ffffff;font-size:22px;font-weight:800"></td></tr>
<tr><td style="padding:28px 26px 10px">
<h1 style="margin:0 0 16px;font-size:24px;line-height:1.25;color:${FOREST}">${escapeHtml(opts.heading)}</h1>
${p}${rows}${cta}
</td></tr>
<tr><td style="padding:18px 26px 26px;border-top:1px solid #e2ded4;font-size:12px;line-height:1.6;color:#5d6b67">
${opts.footerNote ? escapeHtml(opts.footerNote) + "<br>" : ""}
Questions? Reply to this email or call ${escapeHtml(brand.phone)}.<br>
<i>${escapeHtml(brand.tagline)}</i><br>${escapeHtml(brand.name)} · ${escapeHtml(brand.abn)}
</td></tr></table></td></tr></table></body></html>`;
}

export function emailText(opts: { heading: string; paragraphs: string[]; rows?: Row[]; cta?: { label: string; url: string } }) {
  return [
    opts.heading,
    "",
    ...opts.paragraphs,
    "",
    ...(opts.rows ?? []).map(([k, v]) => `${k}: ${v}`),
    "",
    opts.cta ? `${opts.cta.label}: ${opts.cta.url}` : "",
    "",
    `${brand.name} · ${brand.phone}`,
  ].join("\n");
}
