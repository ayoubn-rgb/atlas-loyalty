"use client";

type Props = {
  href: string;
  compact?: boolean;
};

/** Gold "Send WhatsApp ↗" button that opens wa.me in a new tab. */
export default function WhatsAppButton({ href, compact = false }: Props) {
  const cls = compact
    ? "inline-flex items-center gap-1 rounded-md bg-[#C9A96E] px-2 py-1 text-[11px] font-semibold text-[#0A0A0A] hover:bg-[#d8bc85] transition-colors whitespace-nowrap"
    : "inline-flex items-center gap-1.5 rounded-lg bg-[#C9A96E] px-3 py-1.5 text-xs font-bold text-[#0A0A0A] hover:bg-[#d8bc85] transition-colors whitespace-nowrap";

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={cls}
      title="Open WhatsApp with a pre-written stamp update"
    >
      Send WhatsApp{" "}
      <svg
        className="w-3 h-3"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={2.5}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden
      >
        <path d="M7 17L17 7M8 7h9v9" />
      </svg>
    </a>
  );
}
