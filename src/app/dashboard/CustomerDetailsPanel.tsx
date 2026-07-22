"use client";

import { useEffect, useState } from "react";
import { getCustomerDetails } from "./actions";
import type { CustomerDetails, CustomerWithStamps } from "./types";

type Props = {
  customer: CustomerWithStamps;
  stampsRequired: number;
  onClose: () => void;
};

function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString(undefined, {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function CustomerDetailsPanel({
  customer,
  stampsRequired,
  onClose,
}: Props) {
  const [details, setDetails] = useState<CustomerDetails | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    getCustomerDetails(customer.id).then((result) => {
      if (cancelled) return;
      if ("error" in result) setError(result.error);
      else setDetails(result);
    });
    return () => {
      cancelled = true;
    };
  }, [customer.id]);

  return (
    <div
      data-dark
      className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <aside className="w-full max-w-md h-full bg-[#161616] border-l border-[#2A2520] shadow-2xl flex flex-col animate-[slideIn_.2s_ease-out] text-[#F0EAE0]">
        <div className="px-6 py-5 border-b border-[#2A2520] flex items-start justify-between">
          <div>
            <h2 className="text-lg font-bold text-[#F0EAE0]">{customer.name}</h2>
            <p className="text-sm text-[#8A8070] font-mono mt-0.5">
              {customer.phone}
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-[#8A8070] hover:text-[#F0EAE0] transition-colors mt-1"
            aria-label="Fermer le panneau"
          >
            <svg className="w-5 h-5" viewBox="0 0 20 20" fill="currentColor" aria-hidden>
              <path
                fillRule="evenodd"
                d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                clipRule="evenodd"
              />
            </svg>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
          {error && (
            <p className="text-sm text-red-400 bg-red-950/40 border border-red-900/60 rounded-lg px-3 py-2">
              {error}
            </p>
          )}

          {!details && !error && (
            <div className="flex items-center gap-2 text-sm text-[#8A8070]">
              <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden>
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
              </svg>
              Chargement de l&apos;historique…
            </div>
          )}

          {details && (
            <>
              {/* Summary stats */}
              <div className="grid grid-cols-3 gap-3">
                <div className="rounded-xl bg-[#C9A96E]/10 border border-[#C9A96E]/30 p-3 text-center">
                  <p className="text-xl font-bold text-[#C9A96E] tabular-nums">
                    {details.totalVisits}
                  </p>
                  <p className="text-xs text-[#8A8070]">Visites total</p>
                </div>
                <div className="rounded-xl bg-[#1E1E1E] border border-[#2A2520] p-3 text-center">
                  <p className="text-xl font-bold text-[#F0EAE0] tabular-nums">
                    {Math.min(customer.stampCount, stampsRequired)}
                    <span className="text-sm font-normal text-[#8A8070]">
                      /{stampsRequired}
                    </span>
                  </p>
                  <p className="text-xs text-[#8A8070]">Carte actuelle</p>
                </div>
                <div className="rounded-xl bg-[#4CAF7D]/10 border border-[#4CAF7D]/30 p-3 text-center">
                  <p className="text-xl font-bold text-[#4CAF7D] tabular-nums">
                    {details.rewards.length}
                  </p>
                  <p className="text-xs text-[#8A8070]">Récompenses</p>
                </div>
              </div>

              {/* Rewards history */}
              <section>
                <h3 className="text-xs font-semibold uppercase tracking-wide text-[#8A8070] mb-2">
                  Historique des récompenses
                </h3>
                {details.rewards.length === 0 ? (
                  <p className="text-sm text-[#8A8070]">Aucune récompense obtenue pour l&apos;instant.</p>
                ) : (
                  <ul className="space-y-2">
                    {details.rewards.map((r) => (
                      <li
                        key={r.id}
                        className="flex items-center justify-between rounded-lg bg-[#4CAF7D]/10 border border-[#4CAF7D]/30 px-3 py-2"
                      >
                        <span className="text-sm text-[#4CAF7D] flex items-center gap-1.5">
                          <span aria-hidden>🎉</span> Récompense obtenue
                        </span>
                        <span className="text-xs text-[#8A8070] tabular-nums">
                          {formatDateTime(r.created_at)}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              {/* Stamp history */}
              <section>
                <h3 className="text-xs font-semibold uppercase tracking-wide text-[#8A8070] mb-2">
                  Historique des tampons ({details.stamps.length})
                </h3>
                {details.stamps.length === 0 ? (
                  <p className="text-sm text-[#8A8070]">Aucun tampon pour l&apos;instant.</p>
                ) : (
                  <ul className="divide-y divide-[#2A2520]/60">
                    {details.stamps.map((s, i) => (
                      <li
                        key={s.id}
                        className="flex items-center justify-between py-2"
                      >
                        <span className="text-sm text-[#F0EAE0] flex items-center gap-2">
                          <span className="w-5 h-5 rounded-full bg-[#C9A96E]/15 border border-[#C9A96E]/40 text-[#C9A96E] text-[10px] font-bold flex items-center justify-center tabular-nums">
                            {details.stamps.length - i}
                          </span>
                          Tampon
                        </span>
                        <span className="text-xs text-[#8A8070] tabular-nums">
                          {formatDateTime(s.created_at)}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </>
          )}
        </div>
      </aside>
    </div>
  );
}
