// Client-safe helpers for building wa.me deep links — no server code
// or env access so this can be imported from client components freely.

/** Format any Moroccan phone number to E.164 without the leading +.
 *   0661234567 → 212661234567
 *   +212661234567 → 212661234567
 */
export function formatMoroccanPhone(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.startsWith("212")) return digits;
  if (digits.startsWith("0")) return "212" + digits.slice(1);
  return "212" + digits;
}

export type WhatsAppLinkInput = {
  customerName: string;
  customerPhone: string;
  businessName: string;
  stampCount: number;
  stampsRequired: number;
  rewardDescription: string;
};

/** Build a wa.me URL with a pre-written French stamp-update message. */
export function buildWhatsAppUrl({
  customerName,
  customerPhone,
  businessName,
  stampCount,
  stampsRequired,
  rewardDescription,
}: WhatsAppLinkInput): string {
  const filled = Math.min(Math.max(0, stampCount), stampsRequired);
  const remaining = Math.max(0, stampsRequired - filled);
  const progressBar = "●".repeat(filled) + "○".repeat(stampsRequired - filled);
  const status =
    remaining > 0
      ? `Encore ${remaining} visite${remaining === 1 ? "" : "s"} pour votre récompense !`
      : "🎁 Récompense débloquée ! Présentez ce message.";

  const message =
    `Bonjour ${customerName} ! ✨\n\n` +
    `Merci pour votre visite chez ${businessName}.\n\n` +
    `✦ Tampons : ${filled} / ${stampsRequired}\n` +
    `${progressBar}\n\n` +
    `${status}\n\n` +
    `Récompense : ${rewardDescription}`;

  return `https://wa.me/${formatMoroccanPhone(customerPhone)}?text=${encodeURIComponent(message)}`;
}
