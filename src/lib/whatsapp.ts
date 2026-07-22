// ── WATI WhatsApp utility ────────────────────────────────────
// Called directly from server actions — no HTTP round-trip needed.
// If env vars are missing the function is a no-op (logs a warning).

export type WhatsAppParams = {
  phone: string;
  templateName: string;
  parameters: string[];
};

/**
 * Format any Moroccan phone number to the E.164-ish format WATI expects.
 *   0661234567  → 212661234567
 *   212661234567 → 212661234567  (already correct)
 *   +212661234567 → 212661234567  (strip +)
 */
export function formatMoroccanPhone(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.startsWith("212")) return digits;
  if (digits.startsWith("0")) return "212" + digits.slice(1);
  return "212" + digits;
}

export async function sendWhatsApp({
  phone,
  templateName,
  parameters,
}: WhatsAppParams): Promise<{ sent: boolean }> {
  const apiToken = process.env.WATI_API_TOKEN;
  const apiUrl = process.env.WATI_API_URL;

  if (!apiToken || !apiUrl) {
    console.warn("[whatsapp] WATI_API_TOKEN or WATI_API_URL not configured — skipping");
    return { sent: false };
  }

  const whatsappNumber = formatMoroccanPhone(phone);

  try {
    const res = await fetch(
      `${apiUrl}/api/v1/sendTemplateMessage?whatsappNumber=${whatsappNumber}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiToken}`,
        },
        body: JSON.stringify({
          template_name: templateName,
          broadcast_name: templateName,
          parameters: parameters.map((value) => ({ name: "text", value })),
        }),
      }
    );

    if (!res.ok) {
      const body = await res.text();
      console.error(`[whatsapp] WATI ${res.status} for template "${templateName}":`, body);
      return { sent: false };
    }

    console.log(`[whatsapp] ✓ sent "${templateName}" to ${whatsappNumber}`);
    return { sent: true };
  } catch (err) {
    console.error("[whatsapp] fetch error:", err);
    return { sent: false };
  }
}
