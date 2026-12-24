/**
 * Optional Zero-Cost Email Notification Helper (Resend Free Tier: 3,000 emails/month).
 * When RESEND_API_KEY is unset, cleanly skips sending without failing any user form.
 */

export async function sendEmail({
  to,
  subject,
  html,
}: {
  to: string;
  subject: string;
  html: string;
}): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey || !to) return false;

  const from =
    process.env.RESEND_FROM || "Brigade Cœur Solidaire <onboarding@resend.dev>";

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ from, to: [to], subject, html }),
    });
    if (!res.ok) {
      const txt = await res.text();
      console.warn("[mailer] Resend API error:", res.status, txt.slice(0, 180));
      return false;
    }
    return true;
  } catch (err) {
    console.warn("[mailer] Failed to send email:", err);
    return false;
  }
}

export function getPublicBaseUrl(): string {
  return (
    process.env.NEXT_PUBLIC_SITE_URL || "https://brigade-coeur-solidaire.vercel.app"
  ).replace(/\/$/, "");
}
