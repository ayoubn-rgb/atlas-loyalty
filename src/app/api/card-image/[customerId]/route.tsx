import { ImageResponse } from "next/og";

// Dynamic loyalty-card image for sharing (e.g. via WhatsApp).
// Public — data comes from the get_public_card RPC with the anon key.

export const dynamic = "force-dynamic";

const WIDTH = 800;
const HEIGHT = 600;

// Design tokens (match the landing page / card page)
const BG = "#0A0A0A";
const SURFACE = "#161616";
const BORDER = "#2A2520";
const GOLD = "#C9A96E";
const TEXT = "#F0EAE0";
const MUTED = "#8A8070";

type PublicCard = {
  id: string;
  name: string;
  business_name: string;
  business_logo: string | null;
  stamps_required: number;
  reward_description: string;
  stamp_count: number;
};

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function getCard(customerId: string): Promise<PublicCard | null> {
  if (!UUID_RE.test(customerId)) return null;

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

  try {
    const res = await fetch(`${url}/rest/v1/rpc/get_public_card`, {
      method: "POST",
      headers: {
        apikey: anonKey,
        Authorization: `Bearer ${anonKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ customer_id: customerId }),
      cache: "no-store",
    });
    if (!res.ok) {
      console.error("[card-image] RPC failed:", res.status, await res.text());
      return null;
    }
    const data = await res.json();
    const row = (Array.isArray(data) ? data[0] : data) as PublicCard | undefined;
    return row?.business_name ? row : null;
  } catch (err) {
    console.error("[card-image] fetch failed:", err);
    return null;
  }
}

// ── SVG icons (Satori-safe, no font glyph dependencies) ──────

function Star({ size, color }: { size: number; color: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill={color}>
      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
    </svg>
  );
}

function Gift({ size, color }: { size: number; color: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M21 11.25v8.25a1.5 1.5 0 01-1.5 1.5H5.25a1.5 1.5 0 01-1.5-1.5v-8.25M12 4.875A2.625 2.625 0 109.375 7.5H12m0-2.625V7.5m0-2.625A2.625 2.625 0 1114.625 7.5H12m0 0V21m-8.625-9.75h18c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125h-18c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125z" />
    </svg>
  );
}

function notFoundImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: BG,
          gap: 16,
        }}
      >
        <Star size={40} color={GOLD} />
        <div style={{ display: "flex", fontSize: 36, fontWeight: 700, color: TEXT }}>
          Carte introuvable
        </div>
        <div style={{ display: "flex", fontSize: 18, color: MUTED }}>
          Ce lien de carte de fidélité est invalide ou expiré.
        </div>
      </div>
    ),
    { width: WIDTH, height: HEIGHT, status: 404 }
  );
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ customerId: string }> }
) {
  try {
    const { customerId } = await params;
    const card = await getCard(customerId);

    if (!card) return notFoundImage();

    const filled = Math.min(card.stamp_count, card.stamps_required);
    const remaining = Math.max(0, card.stamps_required - filled);
    const rewardReady = card.stamp_count >= card.stamps_required;
    const progressPct = Math.round((filled / card.stamps_required) * 100);

    // Scale stamp size down when many stamps must fit
    const stampSize = card.stamps_required <= 12 ? 54 : 40;

    return new ImageResponse(
      (
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            flexDirection: "column",
            backgroundColor: BG,
            backgroundImage:
              "radial-gradient(circle at 50% 0%, rgba(201,169,110,0.14), transparent 60%)",
            padding: 48,
            fontFamily: "sans-serif",
          }}
        >
          {/* Header: business */}
          <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                width: 56,
                height: 56,
                borderRadius: 14,
                backgroundColor: GOLD,
              }}
            >
              <Star size={30} color={BG} />
            </div>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <div
                style={{
                  display: "flex",
                  fontSize: 32,
                  fontWeight: 700,
                  color: TEXT,
                }}
              >
                {card.business_name}
              </div>
              <div
                style={{
                  display: "flex",
                  fontSize: 13,
                  letterSpacing: 6,
                  color: MUTED,
                }}
              >
                CARTE DE FIDÉLITÉ
              </div>
            </div>
          </div>

          {/* Customer + count */}
          <div
            style={{
              display: "flex",
              alignItems: "flex-end",
              justifyContent: "space-between",
              marginTop: 36,
            }}
          >
            <div style={{ display: "flex", flexDirection: "column" }}>
              <div
                style={{
                  display: "flex",
                  fontSize: 14,
                  letterSpacing: 3,
                  color: MUTED,
                }}
              >
                TITULAIRE
              </div>
              <div
                style={{
                  display: "flex",
                  fontSize: 28,
                  fontWeight: 600,
                  color: TEXT,
                  marginTop: 4,
                }}
              >
                {card.name}
              </div>
            </div>
            <div style={{ display: "flex", alignItems: "baseline" }}>
              <div
                style={{
                  display: "flex",
                  fontSize: 48,
                  fontWeight: 800,
                  color: GOLD,
                }}
              >
                {filled}
              </div>
              <div style={{ display: "flex", fontSize: 24, color: MUTED }}>
                /{card.stamps_required}
              </div>
            </div>
          </div>

          {/* Stamps grid (flex-wrap — Satori has no CSS grid) */}
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: 14,
              marginTop: 28,
            }}
          >
            {Array.from({ length: card.stamps_required }).map((_, i) => {
              const isLast = i === card.stamps_required - 1;
              const isFilled = i < filled;
              return (
                <div
                  key={i}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    width: stampSize,
                    height: stampSize,
                    borderRadius: stampSize / 2,
                    backgroundColor: isFilled
                      ? GOLD
                      : isLast
                        ? "rgba(201,169,110,0.1)"
                        : "transparent",
                    border: isFilled
                      ? `2px solid ${GOLD}`
                      : isLast
                        ? "2px dashed rgba(201,169,110,0.5)"
                        : `2px dashed ${BORDER}`,
                  }}
                >
                  {isFilled ? (
                    isLast ? (
                      <Gift size={stampSize * 0.45} color={BG} />
                    ) : (
                      <Star size={stampSize * 0.45} color={BG} />
                    )
                  ) : isLast ? (
                    <Gift size={stampSize * 0.45} color={GOLD} />
                  ) : null}
                </div>
              );
            })}
          </div>

          {/* Progress bar */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              marginTop: 30,
              gap: 8,
            }}
          >
            <div
              style={{
                display: "flex",
                width: "100%",
                height: 10,
                borderRadius: 5,
                backgroundColor: BORDER,
              }}
            >
              <div
                style={{
                  display: "flex",
                  width: `${progressPct}%`,
                  height: 10,
                  borderRadius: 5,
                  backgroundImage: `linear-gradient(90deg, rgba(201,169,110,0.7), ${GOLD})`,
                }}
              />
            </div>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                fontSize: 15,
              }}
            >
              <div style={{ display: "flex", color: MUTED }}>
                {rewardReady
                  ? "Carte complète !"
                  : `Encore ${remaining} ${remaining === 1 ? "tampon" : "tampons"}`}
              </div>
              <div style={{ display: "flex", color: GOLD, fontWeight: 600 }}>
                {progressPct}%
              </div>
            </div>
          </div>

          {/* Reward footer */}
          <div style={{ display: "flex", flexGrow: 1 }} />
          {rewardReady ? (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 12,
                backgroundColor: GOLD,
                borderRadius: 16,
                padding: "18px 24px",
              }}
            >
              <Star size={20} color={BG} />
              <div
                style={{
                  display: "flex",
                  fontSize: 20,
                  fontWeight: 800,
                  color: BG,
                  letterSpacing: 2,
                }}
              >
                RÉCOMPENSE DÉBLOQUÉE — {card.reward_description}
              </div>
              <Star size={20} color={BG} />
            </div>
          ) : (
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                backgroundColor: SURFACE,
                border: `1px solid ${BORDER}`,
                borderRadius: 16,
                padding: "16px 24px",
                gap: 6,
              }}
            >
              <div
                style={{
                  display: "flex",
                  fontSize: 12,
                  letterSpacing: 4,
                  color: MUTED,
                }}
              >
                VOTRE RÉCOMPENSE
              </div>
              <div
                style={{
                  display: "flex",
                  fontSize: 20,
                  fontWeight: 600,
                  color: GOLD,
                }}
              >
                {card.reward_description}
              </div>
            </div>
          )}
        </div>
      ),
      {
        width: WIDTH,
        height: HEIGHT,
        headers: {
          // Stamp counts change often — don't let intermediaries cache stale cards
          "Cache-Control": "no-store",
        },
      }
    );
  } catch (err) {
    console.error("[card-image] generation failed:", err);
    return new Response("Failed to generate card image", { status: 500 });
  }
}
