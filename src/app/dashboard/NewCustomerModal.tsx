"use client";

import { useRef, useState, useTransition } from "react";
import { createCustomer } from "./actions";

type Props = {
  initialPhone?: string;
  onClose: () => void;
  onCreated: (customerId: string, whatsappSent: boolean) => void;
};

export default function NewCustomerModal({
  initialPhone = "",
  onClose,
  onCreated,
}: Props) {
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const nameRef = useRef<HTMLInputElement>(null);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const name = (form.elements.namedItem("name") as HTMLInputElement).value;
    const phone = (form.elements.namedItem("phone") as HTMLInputElement).value;

    setError(null);
    startTransition(async () => {
      const result = await createCustomer(name, phone);
      if (result.error) {
        setError(result.error);
      } else if (result.id) {
        onCreated(result.id, result.whatsappSent ?? false);
      }
    });
  }

  return (
    <div
      data-dark
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="w-full max-w-sm bg-[#161616] border border-[#2A2520] rounded-2xl shadow-2xl p-6 space-y-5 text-[#F0EAE0]">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-[#F0EAE0]">Nouveau client</h2>
          <button
            onClick={onClose}
            className="text-[#8A8070] hover:text-[#F0EAE0] transition-colors"
            aria-label="Fermer"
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

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-[#F0EAE0] mb-1">
              Nom complet
            </label>
            <input
              ref={nameRef}
              name="name"
              type="text"
              required
              autoFocus
              autoComplete="off"
              placeholder="Jane Smith"
              className="w-full rounded-lg bg-[#1E1E1E] border border-[#2A2520] px-3 py-2 text-sm placeholder:text-[#8A8070]/60 focus:outline-none focus:ring-2 focus:ring-[#C9A96E]/60 focus:border-transparent"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-[#F0EAE0] mb-1">
              Numéro de téléphone
            </label>
            <input
              name="phone"
              type="tel"
              required
              autoComplete="off"
              defaultValue={initialPhone}
              placeholder="0612345678"
              className="w-full rounded-lg bg-[#1E1E1E] border border-[#2A2520] px-3 py-2 text-sm placeholder:text-[#8A8070]/60 focus:outline-none focus:ring-2 focus:ring-[#C9A96E]/60 focus:border-transparent"
            />
          </div>

          {error && (
            <p className="text-sm text-red-400 bg-red-950/40 border border-red-900/60 rounded-lg px-3 py-2">
              {error}
            </p>
          )}

          <div className="flex gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-lg border border-[#2A2520] bg-[#1E1E1E] py-2 text-sm font-medium text-[#8A8070] hover:text-[#F0EAE0] hover:bg-[#0A0A0A] transition-colors"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="flex-1 rounded-lg bg-[#C9A96E] py-2 text-sm font-bold text-[#0A0A0A] hover:bg-[#E8D5B0] disabled:opacity-60 transition-colors"
            >
              {isPending ? "Enregistrement…" : "Ajouter le client"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
