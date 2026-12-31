import { siteConfig, siteUrl } from "@/lib/site-config";
import { budgets, labelFor, pieceTypes, timelines } from "@/lib/inquiry-options";

// Email goes through Resend's HTTP API. It is optional: with no key the site
// saves everything and simply sends nothing. A failed send never breaks the
// request that caused it.
export function emailConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_FROM);
}

function esc(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function wrap(title: string, bodyHtml: string): string {
  return `<div style="font-family:Georgia,serif;max-width:560px;margin:0 auto;padding:32px 24px;color:#2d2d2d">
<p style="font-size:12px;letter-spacing:3px;text-transform:uppercase;color:#b8960c;margin:0 0 8px">${esc(siteConfig.name)}</p>
<h1 style="font-size:24px;font-weight:600;margin:0 0 20px">${esc(title)}</h1>
<div style="font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:1.6;color:#444">${bodyHtml}</div>
</div>`;
}

type Mail = { to: string; subject: string; text: string; html: string; replyTo?: string };

export async function sendEmail(mail: Mail): Promise<boolean> {
  if (!emailConfigured()) return false;
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: process.env.EMAIL_FROM,
        to: [mail.to],
        subject: mail.subject,
        text: mail.text,
        html: mail.html,
        ...(mail.replyTo ? { reply_to: mail.replyTo } : {}),
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) console.error(`[email] Resend answered ${res.status}`);
    return res.ok;
  } catch {
    console.error("[email] send failed");
    return false;
  }
}

export type InquiryMail = {
  id: number;
  ref: string;
  name: string;
  email: string;
  phone: string;
  piece_type: string;
  budget: string;
  timeline: string;
  message: string;
  imageCount: number;
};

// To the owner: someone filled in the form.
export function notifyOwnerOfInquiry(q: InquiryMail): Promise<boolean> {
  const link = `${siteUrl()}/admin/inquiries/${q.id}`;
  const rows: [string, string][] = [
    ["Name", q.name],
    ["Email", q.email],
    ["Phone", q.phone || "Not given"],
    ["Piece", labelFor(pieceTypes, q.piece_type)],
    ["Budget", labelFor(budgets, q.budget)],
    ["Timeline", labelFor(timelines, q.timeline)],
    ["Photos", String(q.imageCount)],
  ];
  const text =
    `New inquiry ${q.ref}\n\n` +
    rows.map(([k, v]) => `${k}: ${v}`).join("\n") +
    `\n\n${q.message}\n\nOpen it: ${link}`;
  const html = wrap(
    `New inquiry ${q.ref}`,
    `<table style="border-collapse:collapse;margin-bottom:16px">${rows
      .map(
        ([k, v]) =>
          `<tr><td style="padding:3px 16px 3px 0;color:#888">${esc(k)}</td><td style="padding:3px 0">${esc(v)}</td></tr>`,
      )
      .join("")}</table>
<p style="white-space:pre-wrap;border-left:2px solid #d4af37;padding-left:12px">${esc(q.message)}</p>
<p><a href="${esc(link)}" style="color:#b8960c">Open it in the admin</a></p>`,
  );
  return sendEmail({
    to: process.env.NOTIFY_EMAIL || siteConfig.contactEmail,
    subject: `New inquiry from ${q.name} (${q.ref})`,
    text,
    html,
    replyTo: q.email,
  });
}

// To the customer: we got it.
export function confirmInquiryToCustomer(q: InquiryMail): Promise<boolean> {
  const first = q.name.split(/\s+/)[0] || q.name;
  const text = `Hi ${first},\n\nThank you for reaching out. We received your inquiry (reference ${q.ref}) and will be in touch soon.\n\nYou can reply to this email with anything you'd like to add.\n\n${siteConfig.name}`;
  const html = wrap(
    "We received your inquiry",
    `<p>Hi ${esc(first)},</p>
<p>Thank you for reaching out. We received your inquiry and will be in touch soon.</p>
<p>Your reference: <strong>${esc(q.ref)}</strong></p>
<p>You can reply to this email with anything you'd like to add.</p>`,
  );
  return sendEmail({
    to: q.email,
    subject: `We received your inquiry (${q.ref})`,
    text,
    html,
    replyTo: process.env.NOTIFY_EMAIL || siteConfig.contactEmail,
  });
}

export function sendPasswordReset(to: string, link: string): Promise<boolean> {
  const text = `Someone asked to reset the password for this email at ${siteConfig.name}.\n\nSet a new password (the link works once, for one hour):\n${link}\n\nIf this wasn't you, ignore this email.`;
  const html = wrap(
    "Reset your password",
    `<p>Someone asked to reset the password for this email.</p>
<p><a href="${esc(link)}" style="display:inline-block;background:#2d2d2d;color:#fff;padding:12px 24px;text-decoration:none;letter-spacing:1px">Set a new password</a></p>
<p>The link works once, for one hour. If this wasn't you, ignore this email.</p>`,
  );
  return sendEmail({ to, subject: "Reset your password", text, html });
}
