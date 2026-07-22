import { createClient } from "@supabase/supabase-js";
import type { Metadata } from "next";

// Public page — always render fresh stamp data
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Votre carte de fidélité — Atlas Loyalty",
  description:
    "Consultez votre carte de fidélité digitale, vos tampons et votre progression vers la récompense.",
};

// ── Design tokens (match the landing page) ───────────────────
// bg #0A0A0A · surface #161616 · border #2A2520
// gold #C9A96E · text #F0EAE0 · muted #8A8070

// Shape returned by the deployed get_public_card(customer_id) function
type PublicCard = {
  id: string;
  name: string;
  business_name: string;
  business_logo: string | null;
  stamps_required: number;
  reward_description: string;
  stamp_count: number;
  rewards_earned?: number;
};

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function getCard(customerId: string): Promise<PublicCard | null> {
  if (!UUID_RE.test(customerId)) return null;

  // Anonymous client — no cookies needed, data comes from a
  // security-definer RPC scoped to a single customer UUID.
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  try {
    const { data, error } = await supabase.rpc("get_public_card", {
      customer_id: customerId,
    });
    console.log("[card] get_public_card data:", data);
    if (error) console.error("[card] get_public_card error:", error);

    if (error || !data) return null;
    // The function returns a single JSON object; tolerate a set-returning
    // variant (array of rows) as well.
    const row = (Array.isArray(data) ? data[0] : data) as PublicCard | undefined;
    return row?.business_name ? row : null;
  } catch (err) {
    // Network failure — treat as not found rather than crashing
    console.error("[card] get_public_card fetch failed:", err);
    return null;
  }
}

function StarIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 20 20" fill="currentColor" aria-hidden>
      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
    </svg>
  );
}

function GiftIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8} aria-hidden>
      <path strokeLinecap="round" strokeLinejoin="round" d="M21 11.25v8.25a1.5 1.5 0 01-1.5 1.5H5.25a1.5 1.5 0 01-1.5-1.5v-8.25M12 4.875A2.625 2.625 0 109.375 7.5H12m0-2.625V7.5m0-2.625A2.625 2.625 0 1114.625 7.5H12m0 0V21m-8.625-9.75h18c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125h-18c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125z" />
    </svg>
  );
}

function CardShell({ children }: { children: React.ReactNode }) {
  return (
    <main className="min-h-screen bg-[#0A0A0A] text-[#F0EAE0] flex items-center justify-center p-4 sm:p-6 font-[family-name:var(--font-geist-sans)] antialiased relative overflow-hidden">
      {/* Gold radial glow */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-[-150px] left-1/2 -translate-x-1/2 w-[600px] h-[400px] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(201,169,110,0.1),transparent_65%)]" />
      </div>
      <div className="w-full max-w-sm space-y-5 relative">{children}</div>
    </main>
  );
}

function PoweredBy() {
  return (
    <p className="text-center text-xs text-[#8A8070]">
      Propulsé par{" "}
      <span className="font-semibold text-[#C9A96E]">Atlas Loyalty</span>
    </p>
  );
}

function NotFoundCard() {
  return (
    <CardShell>
      <div className="rounded-2xl bg-[#161616] border border-[#2A2520] p-8 text-center space-y-3">
        <div className="w-12 h-12 mx-auto rounded-xl bg-[#C9A96E]/10 border border-[#C9A96E]/25 text-[#C9A96E] flex items-center justify-center">
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.6} aria-hidden>
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 15.803 7.5 7.5 0 0015.803 15.803z" />
          </svg>
        </div>
        <h1 className="text-lg font-bold text-[#F0EAE0]">Carte introuvable</h1>
        <p className="text-sm text-[#8A8070] leading-relaxed">
          Ce lien de carte de fidélité est invalide ou expiré. Demandez un
          nouveau lien au commerce.
        </p>
      </div>
      <PoweredBy />
    </CardShell>
  );
}

export default async function CardPage({
  params,
}: {
  params: Promise<{ customerId: string }>;
}) {
  const { customerId } = await params;
  const card = await getCard(customerId);

  if (!card) return <NotFoundCard />;

  const filled = Math.min(card.stamp_count, card.stamps_required);
  const remaining = Math.max(0, card.stamps_required - filled);
  const rewardReady = card.stamp_count >= card.stamps_required;
  const progressPct = Math.round((filled / card.stamps_required) * 100);

  return (
    <CardShell>
      {/* ── Card ─────────────────────────────────────────── */}
      <div className="rounded-2xl bg-[#161616] border border-[#2A2520] overflow-hidden shadow-[0_20px_60px_rgba(0,0,0,0.6),0_0_40px_rgba(201,169,110,0.08)]">
        {/* Business header */}
        <div className="px-6 py-5 border-b border-[#2A2520] flex items-center gap-3">
          {card.business_logo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={card.business_logo}
              alt={`${card.business_name} logo`}
              className="w-10 h-10 rounded-lg object-cover bg-[#0A0A0A] border border-[#2A2520] shrink-0"
            />
          ) : (
            <div className="w-10 h-10 rounded-lg bg-[#C9A96E]/15 border border-[#C9A96E]/30 flex items-center justify-center shrink-0">
              <StarIcon className="w-5 h-5 text-[#C9A96E]" />
            </div>
          )}
          <div className="min-w-0">
            <p className="font-bold text-[#F0EAE0] truncate">
              {card.business_name}
            </p>
            <p className="text-[10px] uppercase tracking-[0.25em] text-[#8A8070]">
              Carte de fidélité
            </p>
          </div>
        </div>

        <div className="p-6 space-y-6">
          {/* Customer + count */}
          <div className="flex items-end justify-between gap-4">
            <div className="min-w-0">
              <p className="text-xs text-[#8A8070] uppercase tracking-wide">
                Titulaire
              </p>
              <p className="font-semibold text-lg text-[#F0EAE0] mt-0.5 truncate">
                {card.name}
              </p>
            </div>
            <p className="text-3xl font-extrabold text-[#C9A96E] tabular-nums shrink-0">
              {filled}
              <span className="text-base font-medium text-[#8A8070]">
                /{card.stamps_required}
              </span>
            </p>
          </div>

          {/* Stamps grid — last slot is the reward (gift) slot */}
          <div className="grid grid-cols-5 gap-2.5">
            {Array.from({ length: card.stamps_required }).map((_, i) => {
              const isLast = i === card.stamps_required - 1;
              const isFilled = i < filled;
              return (
                <div
                  key={i}
                  className={`aspect-square rounded-full flex items-center justify-center border transition-colors ${
                    isFilled
                      ? "bg-[#C9A96E] border-[#C9A96E] shadow-[0_0_14px_rgba(201,169,110,0.35)]"
                      : isLast
                        ? "bg-[#C9A96E]/10 border-[#C9A96E]/40 border-dashed"
                        : "bg-transparent border-[#2A2520] border-dashed"
                  }`}
                >
                  {isFilled ? (
                    isLast ? (
                      <GiftIcon className="w-[45%] h-[45%] text-[#0A0A0A]" />
                    ) : (
                      <StarIcon className="w-[45%] h-[45%] text-[#0A0A0A]" />
                    )
                  ) : isLast ? (
                    <GiftIcon className="w-[45%] h-[45%] text-[#C9A96E]" />
                  ) : null}
                </div>
              );
            })}
          </div>

          {/* Progress bar */}
          <div className="space-y-2">
            <div className="h-1.5 rounded-full bg-[#2A2520] overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#C9A96E]/70 to-[#C9A96E] transition-all"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#8A8070]">
                {rewardReady
                  ? "Carte complète !"
                  : `Encore ${remaining} ${remaining === 1 ? "tampon" : "tampons"}`}
              </span>
              <span className="text-[#C9A96E] font-medium tabular-nums">
                {progressPct}%
              </span>
            </div>
          </div>

          {/* Reward status / description */}
          {rewardReady ? (
            <div className="rounded-xl bg-[#C9A96E] p-4 text-center space-y-1 shadow-[0_0_30px_rgba(201,169,110,0.3)]">
              <p className="font-extrabold text-[#0A0A0A] text-sm uppercase tracking-wide">
                ✦ Récompense débloquée ! ✦
              </p>
              <p className="text-xs text-[#0A0A0A]/80 leading-relaxed">
                Présentez cette carte chez {card.business_name} pour recevoir :{" "}
                <span className="font-bold">{card.reward_description}</span>
              </p>
            </div>
          ) : (
            <div className="rounded-xl bg-[#0A0A0A] border border-[#2A2520] p-4 text-center">
              <p className="text-[10px] text-[#8A8070] font-medium uppercase tracking-[0.25em]">
                Votre récompense
              </p>
              <p className="text-sm font-semibold text-[#C9A96E] mt-1.5">
                {card.reward_description}
              </p>
            </div>
          )}

          {/* Rewards earned to date (only if the RPC provides it) */}
          {(card.rewards_earned ?? 0) > 0 && (
            <p className="text-center text-xs text-[#8A8070]">
              <span className="text-[#C9A96E]">★</span> {card.rewards_earned}{" "}
              {card.rewards_earned === 1 ? "récompense obtenue" : "récompenses obtenues"}
            </p>
          )}
        </div>
      </div>

      <PoweredBy />
    </CardShell>
  );
}
