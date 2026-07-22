"use client";

import { useOptimistic, useState, useTransition, useRef } from "react";
import { useRouter } from "next/navigation";
import { addStamp, removeStamp, deleteCustomers } from "./actions";
import EditCustomerModal from "./EditCustomerModal";
import CustomerDetailsPanel from "./CustomerDetailsPanel";
import WaBadge from "./WaBadge";
import WhatsAppButton from "./WhatsAppButton";
import { buildWhatsAppUrl } from "./whatsappLink";
import { useT } from "@/lib/i18n";
import type { CustomerWithStamps } from "./types";

// ── Sub-components ───────────────────────────────────────────

function Spinner() {
  return (
    <svg
      className="w-3.5 h-3.5 animate-spin"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden
    >
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
    </svg>
  );
}

function TrashIcon() {
  return (
    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8} aria-hidden>
      <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
    </svg>
  );
}

function StatusBadge({
  stampCount,
  stampsRequired,
  t,
}: {
  stampCount: number;
  stampsRequired: number;
  t: (k: "badgeRewardReady" | "badgeNew" | "badgeActive") => string;
}) {
  if (stampCount >= stampsRequired) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-[#4CAF7D]/15 border border-[#4CAF7D]/40 px-2.5 py-0.5 text-xs font-medium text-[#4CAF7D]">
        <span>★</span> {t("badgeRewardReady")}
      </span>
    );
  }
  if (stampCount === 0) {
    return (
      <span className="inline-flex items-center rounded-full bg-[#1E1E1E] border border-[#2A2520] px-2.5 py-0.5 text-xs font-medium text-[#8A8070]">
        {t("badgeNew")}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center rounded-full bg-[#C9A96E]/10 border border-[#C9A96E]/40 px-2.5 py-0.5 text-xs font-medium text-[#C9A96E]">
      {t("badgeActive")}
    </span>
  );
}

function StampMiniBar({ count, total }: { count: number; total: number }) {
  return (
    <div className="flex items-center gap-1.5">
      <div className="flex gap-0.5">
        {Array.from({ length: total }).map((_, i) => (
          <div
            key={i}
            className={`w-3 h-3 rounded-full border transition-all duration-200 ${
              i < count
                ? "bg-[#C9A96E] border-[#C9A96E] scale-110 shadow-[0_0_6px_rgba(201,169,110,0.4)]"
                : "bg-transparent border-[#2A2520]"
            }`}
          />
        ))}
      </div>
      <span className="text-xs text-[#8A8070] tabular-nums">{count}/{total}</span>
    </div>
  );
}

// ── Confirm dialog ────────────────────────────────────────────

function ConfirmDialog({
  title,
  message,
  confirmLabel,
  cancelLabel,
  deletingLabel,
  isPending,
  onConfirm,
  onCancel,
}: {
  title: string;
  message: string;
  confirmLabel: string;
  cancelLabel: string;
  deletingLabel: string;
  isPending: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <div
      data-dark
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm"
      onClick={(e) => e.target === e.currentTarget && onCancel()}
    >
      <div className="w-full max-w-sm bg-[#161616] border border-[#2A2520] rounded-2xl shadow-2xl p-6 space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-red-950/40 border border-red-900/60 text-red-400 flex items-center justify-center shrink-0">
            <TrashIcon />
          </div>
          <h2 className="text-lg font-semibold text-[#F0EAE0]">{title}</h2>
        </div>
        <p className="text-sm text-[#8A8070] leading-relaxed">{message}</p>
        <div className="flex gap-3 pt-1">
          <button
            onClick={onCancel}
            className="flex-1 rounded-lg border border-[#2A2520] bg-[#1E1E1E] py-2 text-sm font-medium text-[#8A8070] hover:text-[#F0EAE0] transition-colors"
          >
            {cancelLabel}
          </button>
          <button
            onClick={onConfirm}
            disabled={isPending}
            className="flex-1 rounded-lg bg-red-600 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60 transition-colors"
          >
            {isPending ? deletingLabel : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Optimistic reducer ────────────────────────────────────────

type OptimisticAction =
  | { type: "delta"; id: string; delta: number }
  | { type: "remove"; ids: string[] };

// ── Row ───────────────────────────────────────────────────────

type RowToast = {
  message: string;
  isError: boolean;
  whatsappSent?: boolean;
  waLink?: string;
};

type RowProps = {
  customer: CustomerWithStamps;
  stampsRequired: number;
  isPending: boolean;
  isSelected: boolean;
  toast: RowToast | null;
  onToggleSelect: () => void;
  onStamp: () => void;
  onUnstamp: () => void;
  onDelete: () => void;
  onEdit: () => void;
  onShowDetails: () => void;
  t: ReturnType<typeof useT>;
};

function CustomerRow({
  customer,
  stampsRequired,
  isPending,
  isSelected,
  toast,
  onToggleSelect,
  onStamp,
  onUnstamp,
  onDelete,
  onEdit,
  onShowDetails,
  t,
}: RowProps) {
  function handleRowClick(e: React.MouseEvent) {
    if ((e.target as HTMLElement).closest("button, input, a")) return;
    onEdit();
  }

  return (
    <tr
      onClick={handleRowClick}
      className={`transition-colors cursor-pointer ${
        isSelected ? "bg-[#C9A96E]/5" : "hover:bg-[#1E1E1E]"
      }`}
    >
      <td className="py-3.5 pl-6 pr-2 w-10">
        <input
          type="checkbox"
          checked={isSelected}
          onChange={onToggleSelect}
          className="w-4 h-4 rounded border-[#2A2520] bg-[#1E1E1E] text-[#C9A96E] focus:ring-[#C9A96E]/50 focus:ring-offset-0 cursor-pointer accent-[#C9A96E]"
          aria-label={`Sélectionner ${customer.name}`}
        />
      </td>
      <td className="py-3.5 pr-3">
        <div>
          <button
            onClick={onShowDetails}
            className="text-sm font-medium text-[#F0EAE0] hover:text-[#C9A96E] hover:underline underline-offset-2 transition-colors text-left"
            title="Voir l'historique"
          >
            {customer.name}
          </button>
          <p className="text-xs text-[#8A8070] font-mono mt-0.5">{customer.phone}</p>
        </div>
      </td>
      <td className="px-3 py-3.5">
        <StampMiniBar count={customer.stampCount} total={stampsRequired} />
      </td>
      <td className="px-3 py-3.5">
        <StatusBadge stampCount={customer.stampCount} stampsRequired={stampsRequired} t={t} />
      </td>
      <td className="py-3.5 pl-3 pr-6 text-right">
        {toast ? (
          <span
            className={`inline-flex items-center gap-1.5 text-xs font-medium transition-opacity ${
              toast.isError ? "text-red-400" : "text-[#C9A96E]"
            }`}
          >
            {toast.message}
            {toast.whatsappSent && <WaBadge />}
            {toast.waLink && <WhatsAppButton href={toast.waLink} compact />}
          </span>
        ) : (
          <div className="inline-flex items-center gap-1.5">
            <button
              onClick={onUnstamp}
              disabled={isPending || customer.stampCount <= 0}
              className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-[#1E1E1E] border border-[#2A2520] text-[#8A8070] hover:text-[#F0EAE0] hover:border-[#C9A96E]/40 disabled:opacity-40 transition-colors text-sm leading-none"
              title="Retirer un tampon"
              aria-label={`Retirer un tampon à ${customer.name}`}
            >
              −
            </button>
            <button
              onClick={onStamp}
              disabled={isPending}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#C9A96E] px-3 py-1.5 text-xs font-bold text-[#0A0A0A] hover:bg-[#E8D5B0] disabled:opacity-60 transition-colors"
            >
              {isPending ? (
                <>
                  <Spinner />
                  …
                </>
              ) : (
                t("tableStamp")
              )}
            </button>
            <button
              onClick={onDelete}
              disabled={isPending}
              className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-[#1E1E1E] border border-red-900/50 text-red-400 hover:bg-red-950/40 hover:border-red-700 disabled:opacity-40 transition-colors"
              title="Supprimer le client"
              aria-label={`Supprimer ${customer.name}`}
            >
              <TrashIcon />
            </button>
          </div>
        )}
      </td>
    </tr>
  );
}

// ── Table ─────────────────────────────────────────────────────

type Props = {
  customers: CustomerWithStamps[];
  stampsRequired: number;
  businessName: string;
  rewardDescription: string;
};

export default function CustomersTable({
  customers,
  stampsRequired,
  businessName,
  rewardDescription,
}: Props) {
  const router = useRouter();
  const t = useT();
  const [search, setSearch] = useState("");
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [rowToasts, setRowToasts] = useState<Record<string, RowToast>>({});
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [editing, setEditing] = useState<CustomerWithStamps | null>(null);
  const [details, setDetails] = useState<CustomerWithStamps | null>(null);
  const [confirming, setConfirming] = useState<string[] | null>(null);
  const [deletePending, setDeletePending] = useState(false);
  const toastTimers = useRef<Record<string, ReturnType<typeof setTimeout>>>({});
  const [, startTransition] = useTransition();

  const [optimisticCustomers, applyOptimistic] = useOptimistic(
    customers,
    (state, action: OptimisticAction) => {
      if (action.type === "remove") {
        return state.filter((c) => !action.ids.includes(c.id));
      }
      return state.map((c) =>
        c.id === action.id
          ? {
              ...c,
              stampCount: Math.max(0, c.stampCount + action.delta),
              hasReward: c.stampCount + action.delta >= stampsRequired,
            }
          : c
      );
    }
  );

  function setRowToast(
    id: string,
    message: string,
    isError: boolean,
    whatsappSent = false,
    waLink?: string
  ) {
    if (toastTimers.current[id]) clearTimeout(toastTimers.current[id]);
    setRowToasts((prev) => ({
      ...prev,
      [id]: { message, isError, whatsappSent, waLink },
    }));
    toastTimers.current[id] = setTimeout(
      () => {
        setRowToasts((prev) => {
          const next = { ...prev };
          delete next[id];
          return next;
        });
      },
      waLink ? 12000 : 2500
    );
  }

  function handleStamp(customer: CustomerWithStamps) {
    if (pendingId) return;
    const nextCount = customer.stampCount + 1;
    const isRewardOnNext = nextCount >= stampsRequired;

    startTransition(async () => {
      setPendingId(customer.id);
      applyOptimistic({ type: "delta", id: customer.id, delta: 1 });
      setRowToast(
        customer.id,
        isRewardOnNext ? "🎉 Récompense !" : `${nextCount}/${stampsRequired}`,
        false,
        false
      );

      try {
        const result = await addStamp(customer.id);

        if (result.error) {
          setRowToast(customer.id, "Erreur : " + result.error, true, false);
        } else {
          const msg = result.reward ? "🎉 Récompense obtenue !" : `${nextCount}/${stampsRequired}`;
          const waLink = buildWhatsAppUrl({
            customerName: customer.name,
            customerPhone: customer.phone,
            businessName,
            stampCount: nextCount,
            stampsRequired,
            rewardDescription,
          });
          setRowToast(customer.id, msg, false, result.whatsappSent, waLink);
          router.refresh();
        }
      } finally {
        setPendingId(null);
      }
    });
  }

  function handleUnstamp(customer: CustomerWithStamps) {
    if (pendingId || customer.stampCount <= 0) return;
    const nextCount = customer.stampCount - 1;

    startTransition(async () => {
      setPendingId(customer.id);
      applyOptimistic({ type: "delta", id: customer.id, delta: -1 });
      setRowToast(customer.id, `${nextCount}/${stampsRequired}`, false, false);

      try {
        const result = await removeStamp(customer.id);
        if (result.error) {
          setRowToast(customer.id, "Erreur : " + result.error, true, false);
        } else {
          router.refresh();
        }
      } finally {
        setPendingId(null);
      }
    });
  }

  function handleDelete(ids: string[]) {
    startTransition(async () => {
      setDeletePending(true);
      applyOptimistic({ type: "remove", ids });

      try {
        const result = await deleteCustomers(ids);
        if (result.error) {
          setConfirming(null);
          const first = ids[0];
          if (first) setRowToast(first, "Erreur : " + result.error, true, false);
        } else {
          setConfirming(null);
          setSelected((prev) => {
            const next = new Set(prev);
            ids.forEach((id) => next.delete(id));
            return next;
          });
          router.refresh();
        }
      } finally {
        setDeletePending(false);
      }
    });
  }

  function toggleSelect(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  const filtered = optimisticCustomers.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.phone.includes(search)
  );

  const allFilteredSelected =
    filtered.length > 0 && filtered.every((c) => selected.has(c.id));

  function toggleSelectAll() {
    setSelected((prev) => {
      if (allFilteredSelected) {
        const next = new Set(prev);
        filtered.forEach((c) => next.delete(c.id));
        return next;
      }
      return new Set([...prev, ...filtered.map((c) => c.id)]);
    });
  }

  const selectedCount = selected.size;
  const confirmingCustomers = confirming
    ? customers.filter((c) => confirming.includes(c.id))
    : [];

  return (
    <div className="bg-[#161616] rounded-2xl border border-[#2A2520] overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-[#2A2520] gap-4">
        <h2 className="text-sm font-semibold text-[#F0EAE0] shrink-0">
          {t("tableCustomers")}{" "}
          <span className="text-[#8A8070] font-normal">({customers.length})</span>
        </h2>

        {/* Bulk action bar */}
        {selectedCount > 0 && (
          <div className="flex items-center gap-3 flex-1 justify-center">
            <span className="text-xs text-[#8A8070]">
              {selectedCount}{" "}
              {selectedCount > 1
                ? t("tableBulkSelectedPlural")
                : t("tableBulkSelected")}
            </span>
            <button
              onClick={() => setConfirming([...selected])}
              className="inline-flex items-center gap-1.5 rounded-lg bg-red-950/40 border border-red-900/60 px-3 py-1.5 text-xs font-medium text-red-400 hover:bg-red-950/70 transition-colors"
            >
              <TrashIcon />
              {t("tableBulkDelete")}
            </button>
            <button
              onClick={() => setSelected(new Set())}
              className="text-xs text-[#8A8070] hover:text-[#F0EAE0] transition-colors"
            >
              {t("tableBulkClear")}
            </button>
          </div>
        )}

        <div className="relative shrink-0">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            autoComplete="off"
            placeholder={t("tableSearch")}
            className="rounded-lg bg-[#1E1E1E] border border-[#2A2520] pl-8 pr-3 py-1.5 text-xs placeholder:text-[#8A8070]/60 focus:outline-none focus:ring-2 focus:ring-[#C9A96E]/60 focus:border-transparent w-52"
          />
          <svg
            className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#8A8070]"
            fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 15.803 7.5 7.5 0 0015.803 15.803z" />
          </svg>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="px-6 py-12 text-center text-sm text-[#8A8070]">
          {search ? t("tableNoMatch") : t("tableEmpty")}
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-[#2A2520] text-left text-xs font-medium uppercase tracking-wide text-[#8A8070]">
                <th className="py-3 pl-6 pr-2 w-10">
                  <input
                    type="checkbox"
                    checked={allFilteredSelected}
                    onChange={toggleSelectAll}
                    className="w-4 h-4 rounded border-[#2A2520] bg-[#1E1E1E] text-[#C9A96E] focus:ring-[#C9A96E]/50 focus:ring-offset-0 cursor-pointer accent-[#C9A96E]"
                    aria-label="Sélectionner tous les clients"
                  />
                </th>
                <th className="py-3 pr-3">{t("tableHeaderCustomer")}</th>
                <th className="px-3 py-3">{t("tableHeaderStamps")}</th>
                <th className="px-3 py-3">{t("tableHeaderStatus")}</th>
                <th className="py-3 pl-3 pr-6 text-right">{t("tableHeaderActions")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#2A2520]/60">
              {filtered.map((c) => (
                <CustomerRow
                  key={c.id}
                  customer={c}
                  stampsRequired={stampsRequired}
                  isPending={pendingId === c.id}
                  isSelected={selected.has(c.id)}
                  toast={rowToasts[c.id] ?? null}
                  onToggleSelect={() => toggleSelect(c.id)}
                  onStamp={() => handleStamp(c)}
                  onUnstamp={() => handleUnstamp(c)}
                  onDelete={() => setConfirming([c.id])}
                  onEdit={() => setEditing(c)}
                  onShowDetails={() => setDetails(c)}
                  t={t}
                />
              ))}
            </tbody>
          </table>
        </div>
      )}

      {editing && (
        <EditCustomerModal
          customer={editing}
          stampsRequired={stampsRequired}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            router.refresh();
          }}
        />
      )}

      {details && (
        <CustomerDetailsPanel
          customer={details}
          stampsRequired={stampsRequired}
          onClose={() => setDetails(null)}
        />
      )}

      {confirming && (
        <ConfirmDialog
          title={confirming.length === 1 ? t("confirmDeleteOne") : t("confirmDeleteMany")}
          message={
            confirming.length === 1
              ? `${confirmingCustomers[0]?.name ?? ""}`
              : `${confirming.length}`
          }
          confirmLabel={
            confirming.length === 1
              ? t("confirmDelete")
              : `${t("confirmDelete")} (${confirming.length})`
          }
          cancelLabel={t("confirmCancel")}
          deletingLabel={t("confirmDeleting")}
          isPending={deletePending}
          onConfirm={() => handleDelete(confirming)}
          onCancel={() => setConfirming(null)}
        />
      )}
    </div>
  );
}
