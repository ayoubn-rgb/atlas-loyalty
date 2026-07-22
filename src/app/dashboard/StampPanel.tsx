"use client";

import {
  useCallback,
  useEffect,
  useOptimistic,
  useRef,
  useState,
  useTransition,
} from "react";
import { useRouter } from "next/navigation";
import { addStamp } from "./actions";
import NewCustomerModal from "./NewCustomerModal";
import WaBadge from "./WaBadge";
import WhatsAppButton from "./WhatsAppButton";
import { buildWhatsAppUrl } from "./whatsappLink";
import { useT } from "@/lib/i18n";
import type { LookupResult } from "./types";

// ── Sub-components ───────────────────────────────────────────

function Spinner({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg
      className={`${className} animate-spin`}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden
    >
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="4"
      />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
      />
    </svg>
  );
}

function StampDots({ count, total }: { count: number; total: number }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {Array.from({ length: total }).map((_, i) => (
        <div
          key={i}
          className={`w-6 h-6 rounded-full border-2 transition-all duration-200 ${
            i < count
              ? "bg-[#C9A96E] border-[#C9A96E] scale-110 shadow-[0_0_10px_rgba(201,169,110,0.35)]"
              : "bg-transparent border-[#2A2520]"
          }`}
        />
      ))}
    </div>
  );
}

type ToastState = {
  message: string;
  reward: boolean;
  whatsappSent: boolean;
  waLink?: string;
} | null;

// ── Main component ────────────────────────────────────────────

export default function StampPanel({
  stampsRequired,
  businessName,
  rewardDescription,
}: {
  stampsRequired: number;
  businessName: string;
  rewardDescription: string;
}) {
  const router = useRouter();
  const t = useT();
  const [phone, setPhone] = useState("");
  const [lookup, setLookup] = useState<LookupResult | "not_found" | "loading" | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [toast, setToast] = useState<ToastState>(null);
  const [isPending, startTransition] = useTransition();
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const foundCustomer =
    lookup !== null && lookup !== "not_found" && lookup !== "loading"
      ? lookup
      : null;

  const [optimisticCount, addOptimisticCount] = useOptimistic(
    foundCustomer?.stampCount ?? 0,
    (current, delta: number) => Math.min(current + delta, stampsRequired)
  );

  const showToast = useCallback(
    (
      message: string,
      reward: boolean,
      whatsappSent = false,
      waLink?: string
    ) => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      setToast({ message, reward, whatsappSent, waLink });
      toastTimerRef.current = setTimeout(
        () => setToast(null),
        waLink ? 12000 : 3500
      );
    },
    []
  );

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    const digits = phone.replace(/\D/g, "");
    const tooShort = digits.length < 6;

    debounceRef.current = setTimeout(
      async () => {
        if (tooShort) {
          setLookup(null);
          return;
        }
        setLookup("loading");
        try {
          const res = await fetch(
            `/api/customers/lookup?phone=${encodeURIComponent(phone.trim())}`
          );
          const data = await res.json();
          setLookup(data ?? "not_found");
        } catch {
          setLookup("not_found");
        }
      },
      tooShort ? 0 : 350
    );

    return () => { if (debounceRef.current) clearTimeout(debounceRef.current); };
  }, [phone]);

  function handleAddStamp() {
    if (!foundCustomer) return;

    const nextCount = Math.min(foundCustomer.stampCount + 1, stampsRequired);
    const isRewardOnNext = nextCount >= stampsRequired;

    startTransition(async () => {
      addOptimisticCount(1);
      showToast(
        `Tamponné ! ${foundCustomer.name} — ${nextCount}/${stampsRequired}`,
        false,
        false
      );

      const result = await addStamp(foundCustomer.id);

      if (result.error) {
        showToast(`Échec du tampon : ${result.error}`, false, false);
        return;
      }

      const waLink = buildWhatsAppUrl({
        customerName: foundCustomer.name,
        customerPhone: foundCustomer.phone,
        businessName,
        stampCount: nextCount,
        stampsRequired,
        rewardDescription,
      });
      if (result.reward || isRewardOnNext) {
        showToast(
          `🎉 Récompense obtenue par ${foundCustomer.name} ! Carte remise à zéro.`,
          true,
          result.whatsappSent,
          waLink
        );
      } else {
        showToast(
          `Tamponné ! ${foundCustomer.name} — ${nextCount}/${stampsRequired}`,
          false,
          result.whatsappSent,
          waLink
        );
      }
      setPhone("");
      setLookup(null);
      router.refresh();
    });
  }

  return (
    <div className="bg-[#161616] rounded-2xl border border-[#2A2520] p-6 space-y-5">
      {/* Toast — gold left border on success, red on error */}
      {toast && (
        <div
          role="status"
          className={`flex items-center gap-2.5 rounded-xl bg-[#161616] border border-[#2A2520] border-l-4 px-4 py-3 text-sm font-medium ${
            toast.reward
              ? "border-l-[#4CAF7D] text-[#F0EAE0]"
              : toast.message.startsWith("Échec")
                ? "border-l-red-500 text-red-400"
                : "border-l-[#C9A96E] text-[#F0EAE0]"
          }`}
        >
          {toast.reward ? (
            <span className="text-base">🎉</span>
          ) : toast.message.startsWith("Échec") ? (
            <svg className="w-4 h-4 shrink-0 text-red-400" viewBox="0 0 20 20" fill="currentColor" aria-hidden>
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
          ) : (
            <svg className="w-4 h-4 shrink-0 text-[#C9A96E]" viewBox="0 0 20 20" fill="currentColor" aria-hidden>
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
          )}
          <span className="flex-1">{toast.message}</span>
          {toast.whatsappSent && <WaBadge />}
          {toast.waLink && <WhatsAppButton href={toast.waLink} />}
        </div>
      )}

      <div className="flex items-start gap-4">
        {/* Phone input */}
        <div className="flex-1">
          <label className="block text-sm font-medium text-[#F0EAE0] mb-1.5">
            {t("dashCustomerPhone")}
          </label>
          <div className="relative">
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              autoComplete="off"
              placeholder="0612345678"
              className="w-full rounded-xl bg-[#1E1E1E] border border-[#2A2520] pl-10 pr-4 py-2.5 text-sm placeholder:text-[#8A8070]/60 focus:outline-none focus:ring-2 focus:ring-[#C9A96E]/60 focus:border-transparent transition-shadow"
            />
            <svg
              className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8A8070]"
              fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8} aria-hidden
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 01-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z" />
            </svg>
          </div>
        </div>

        {/* New customer — gold */}
        <div className="pt-6">
          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-2 rounded-xl bg-[#C9A96E] px-4 py-2.5 text-sm font-bold text-[#0A0A0A] hover:bg-[#E8D5B0] transition-colors whitespace-nowrap"
          >
            <svg className="w-4 h-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden>
              <path d="M10 5a1 1 0 011 1v3h3a1 1 0 110 2h-3v3a1 1 0 11-2 0v-3H6a1 1 0 110-2h3V6a1 1 0 011-1z" />
            </svg>
            {t("dashNewCustomer")}
          </button>
        </div>
      </div>

      {/* Lookup: loading */}
      {lookup === "loading" && (
        <div className="flex items-center gap-2 text-sm text-[#8A8070]">
          <Spinner />
          {t("dashLookupLoading")}
        </div>
      )}

      {/* Lookup: not found */}
      {lookup === "not_found" && phone.trim() && (
        <div className="flex items-center justify-between rounded-xl bg-[#1E1E1E] border border-[#2A2520] px-4 py-3">
          <p className="text-sm text-[#8A8070]">
            {t("dashNotFoundFor")}{" "}
            <span className="font-mono font-medium text-[#F0EAE0]">{phone}</span>
          </p>
          <button
            onClick={() => setShowModal(true)}
            className="text-sm font-semibold text-[#C9A96E] hover:text-[#E8D5B0] transition-colors underline underline-offset-2"
          >
            {t("dashAddThem")}
          </button>
        </div>
      )}

      {/* Lookup: found */}
      {foundCustomer && (
        <div className="rounded-xl bg-[#0A0A0A] border border-[#2A2520] p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-semibold text-[#F0EAE0]">{foundCustomer.name}</p>
              <p className="text-xs text-[#8A8070] font-mono mt-0.5">{foundCustomer.phone}</p>
            </div>
            <div className="text-right">
              <p className="text-2xl font-bold text-[#C9A96E] tabular-nums">
                {optimisticCount}
                <span className="text-sm font-normal text-[#8A8070]">
                  /{foundCustomer.stampsRequired}
                </span>
              </p>
              <p className="text-xs text-[#8A8070]">{t("dashStampsSuffix")}</p>
            </div>
          </div>

          <StampDots count={optimisticCount} total={foundCustomer.stampsRequired} />

          <button
            onClick={handleAddStamp}
            disabled={isPending}
            className="w-full flex items-center justify-center gap-2 rounded-xl bg-[#C9A96E] py-2.5 text-sm font-bold text-[#0A0A0A] hover:bg-[#E8D5B0] disabled:opacity-60 transition-colors"
          >
            {isPending ? (
              <>
                <Spinner className="w-4 h-4" />
                {t("dashAddingStamp")}
              </>
            ) : (
              t("dashAddStamp")
            )}
          </button>
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <NewCustomerModal
          initialPhone={phone}
          onClose={() => setShowModal(false)}
          onCreated={(_id, whatsappSent) => {
            setShowModal(false);
            setPhone("");
            setLookup(null);
            showToast("Client ajouté !", false, whatsappSent);
            router.refresh();
          }}
        />
      )}
    </div>
  );
}
