"use client";

import { useState, useTransition } from "react";
import {
  updateBusinessProfile,
  updateCardSettings,
  changePassword,
  deleteAccount,
} from "./actions";
import type { Business } from "@/app/dashboard/types";

// ── Design tokens ────────────────────────────────────────────
// bg #0A0A0A · surface #161616 · border #2A2520
// gold #C9A96E · text #F0EAE0 · muted #8A8070

const inputCls =
  "w-full rounded-xl bg-[#0A0A0A] border border-[#2A2520] px-3 py-2.5 text-sm placeholder:text-[#8A8070]/60 focus:outline-none focus:ring-2 focus:ring-[#C9A96E]/60 focus:border-transparent transition-shadow";

const goldBtnCls =
  "rounded-xl bg-[#C9A96E] px-5 py-2.5 text-sm font-bold text-[#0A0A0A] hover:bg-[#d8bc85] disabled:opacity-60 transition-colors";

function Section({
  title,
  description,
  children,
  danger = false,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
  danger?: boolean;
}) {
  return (
    <section
      className={`rounded-2xl bg-[#161616] border p-6 sm:p-8 space-y-5 ${
        danger ? "border-red-900/60" : "border-[#2A2520]"
      }`}
    >
      <div>
        <h2
          className={`text-sm font-bold uppercase tracking-[0.2em] ${
            danger ? "text-red-400" : "text-[#C9A96E]"
          }`}
        >
          {title}
        </h2>
        {description && (
          <p className="mt-1.5 text-sm text-[#8A8070]">{description}</p>
        )}
      </div>
      {children}
    </section>
  );
}

function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <label className="block text-sm font-medium text-[#F0EAE0]">
        {label}
      </label>
      {children}
      {hint && <p className="text-xs text-[#8A8070]">{hint}</p>}
    </div>
  );
}

function Spinner() {
  return (
    <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
    </svg>
  );
}

type Props = {
  business: Business;
  email: string;
  previewCustomerId: string | null;
};

export default function SettingsForm({
  business,
  email,
  previewCustomerId,
}: Props) {
  const [toast, setToast] = useState<{ message: string; isError: boolean } | null>(null);
  const [logoUrl, setLogoUrl] = useState(business.logo_url ?? "");
  const [logoBroken, setLogoBroken] = useState(false);
  const [previewBump, setPreviewBump] = useState(0);
  const [confirmName, setConfirmName] = useState("");
  const [pendingSection, setPendingSection] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  function showToast(message: string, isError = false) {
    setToast({ message, isError });
    setTimeout(() => setToast(null), 3500);
  }

  function submit(
    section: string,
    action: (fd: FormData) => Promise<{ error?: string }>,
    afterSuccess?: (form: HTMLFormElement) => void
  ) {
    return (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      const form = e.currentTarget;
      const formData = new FormData(form);
      startTransition(async () => {
        setPendingSection(section);
        try {
          const result = await action(formData);
          if (result?.error) {
            showToast(result.error, true);
          } else {
            showToast("Settings saved ✓");
            afterSuccess?.(form);
          }
        } finally {
          setPendingSection(null);
        }
      });
    };
  }

  return (
    <div className="space-y-6">
      {/* Toast */}
      {toast && (
        <div
          role="status"
          className={`fixed top-20 right-6 z-50 rounded-xl px-4 py-3 text-sm font-medium shadow-2xl border ${
            toast.isError
              ? "bg-[#161616] border-red-900/60 text-red-400"
              : "bg-[#161616] border-[#C9A96E]/40 text-[#C9A96E]"
          }`}
        >
          {toast.message}
        </div>
      )}

      {/* ── 1. Business profile ─────────────────────────────── */}
      <Section
        title="Business profile"
        description="Your name and logo, shown on the dashboard and customer cards."
      >
        <form
          onSubmit={submit("profile", updateBusinessProfile)}
          className="space-y-4"
        >
          <Field label="Business name">
            <input
              name="name"
              type="text"
              required
              autoComplete="off"
              defaultValue={business.name}
              className={inputCls}
            />
          </Field>

          <Field
            label="Logo URL"
            hint="Optional. Direct link to a square PNG or JPG."
          >
            <div className="flex items-start gap-3">
              <input
                name="logo_url"
                type="url"
                autoComplete="off"
                value={logoUrl}
                onChange={(e) => {
                  setLogoUrl(e.target.value);
                  setLogoBroken(false);
                }}
                placeholder="https://example.com/logo.png"
                className={inputCls}
              />
              {logoUrl.trim() && !logoBroken ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={logoUrl.trim()}
                  alt="Logo preview"
                  onError={() => setLogoBroken(true)}
                  className="h-11 w-11 rounded-xl object-cover border border-[#2A2520] shrink-0"
                />
              ) : (
                <div className="h-11 w-11 rounded-xl border border-dashed border-[#2A2520] shrink-0 flex items-center justify-center text-[10px] text-[#8A8070]">
                  {logoBroken ? "✕" : "—"}
                </div>
              )}
            </div>
            {logoBroken && (
              <p className="text-xs text-red-400">
                This URL doesn&apos;t load as an image.
              </p>
            )}
          </Field>

          <button
            type="submit"
            disabled={pendingSection === "profile"}
            className={`${goldBtnCls} inline-flex items-center gap-2`}
          >
            {pendingSection === "profile" && <Spinner />}
            Save profile
          </button>
        </form>
      </Section>

      {/* ── 2. Loyalty card settings ────────────────────────── */}
      <Section
        title="Loyalty card"
        description="What customers earn and how many stamps it takes."
      >
        <form
          onSubmit={submit("card", updateCardSettings, () =>
            setPreviewBump((b) => b + 1)
          )}
          className="space-y-4"
        >
          <Field
            label="Reward description"
            hint='Shown on the card, e.g. "Un échantillon exclusif offert".'
          >
            <input
              name="reward_description"
              type="text"
              required
              autoComplete="off"
              defaultValue={business.reward_description}
              className={inputCls}
            />
          </Field>

          <Field
            label="Stamps required"
            hint="Number of stamps needed to earn the reward (3–30)."
          >
            <input
              name="stamps_required"
              type="number"
              required
              min={3}
              max={30}
              autoComplete="off"
              defaultValue={business.stamps_required}
              className={`${inputCls} w-28`}
            />
          </Field>

          <button
            type="submit"
            disabled={pendingSection === "card"}
            className={`${goldBtnCls} inline-flex items-center gap-2`}
          >
            {pendingSection === "card" && <Spinner />}
            Save card settings
          </button>
        </form>

        {/* Card image preview */}
        <div className="pt-2 border-t border-[#2A2520] space-y-2">
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#8A8070]">
            Card preview
          </p>
          {previewCustomerId ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={`/api/card-image/${previewCustomerId}?v=${previewBump}`}
              alt="Loyalty card preview"
              className="w-full rounded-xl border border-[#2A2520]"
            />
          ) : (
            <p className="text-sm text-[#8A8070]">
              Add your first customer to see a live preview of their card.
            </p>
          )}
        </div>
      </Section>

      {/* ── 3. Account ──────────────────────────────────────── */}
      <Section title="Account" description="Your login credentials.">
        <Field label="Email">
          <input
            type="email"
            value={email}
            readOnly
            disabled
            className={`${inputCls} opacity-60 cursor-not-allowed`}
          />
        </Field>

        <form
          onSubmit={submit("password", changePassword, (form) => form.reset())}
          className="space-y-4"
        >
          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="New password">
              <input
                name="newPassword"
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                placeholder="At least 8 characters"
                className={inputCls}
              />
            </Field>
            <Field label="Confirm password">
              <input
                name="confirmPassword"
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                placeholder="Repeat the password"
                className={inputCls}
              />
            </Field>
          </div>

          <button
            type="submit"
            disabled={pendingSection === "password"}
            className={`${goldBtnCls} inline-flex items-center gap-2`}
          >
            {pendingSection === "password" && <Spinner />}
            Update password
          </button>
        </form>
      </Section>

      {/* ── 4. Danger zone ──────────────────────────────────── */}
      <Section
        title="Danger zone"
        description="Deleting your account removes your business, all customers, stamps and rewards. This cannot be undone."
        danger
      >
        <form
          onSubmit={submit("delete", deleteAccount)}
          className="space-y-4"
        >
          <Field
            label={`Type "${business.name}" to confirm`}
          >
            <input
              name="confirmName"
              type="text"
              autoComplete="off"
              value={confirmName}
              onChange={(e) => setConfirmName(e.target.value)}
              placeholder={business.name}
              className={`${inputCls} border-red-900/40 focus:ring-red-500/50`}
            />
          </Field>

          <button
            type="submit"
            disabled={confirmName.trim() !== business.name || pendingSection === "delete"}
            className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-red-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            {pendingSection === "delete" && <Spinner />}
            Delete account permanently
          </button>
        </form>
      </Section>
    </div>
  );
}
