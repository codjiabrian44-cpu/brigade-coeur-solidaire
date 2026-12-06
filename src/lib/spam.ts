/**
 * Lightweight anti-spam verification (honeypot + simple arithmetic check)
 * Zero external CAPTCHA friction while blocking automated bots.
 */
export function verifyAntiSpam(body: {
  website?: string;
  captchaAnswer?: string | number;
  captchaExpected?: string | number;
}): { ok: boolean; error?: string } {
  if (body.website && String(body.website).trim().length > 0) {
    return { ok: false, error: "Requête rejetée (protection anti-spam)." };
  }
  if (
    body.captchaExpected !== undefined &&
    String(body.captchaAnswer ?? "").trim() !== String(body.captchaExpected).trim()
  ) {
    return { ok: false, error: "Vérification anti-spam incorrecte." };
  }
  return { ok: true };
}
