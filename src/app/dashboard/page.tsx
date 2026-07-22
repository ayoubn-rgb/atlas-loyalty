import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { logout } from "@/app/login/actions";
import StampPanel from "./StampPanel";
import CustomersTable from "./CustomersTable";
import LanguageToggle from "@/components/LanguageToggle";
import { getT } from "@/lib/i18n-server";
import type { Business, CustomerWithStamps } from "./types";

// ── Helpers ─────────────────────────────────────────────────

function startOfToday(): string {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d.toISOString();
}

function startOfThisMonth(): string {
  const d = new Date();
  d.setDate(1);
  d.setHours(0, 0, 0, 0);
  return d.toISOString();
}

function computeCustomers(
  customers: { id: string; name: string; phone: string; created_at: string }[],
  stamps: { customer_id: string; created_at: string }[],
  rewards: { customer_id: string; created_at: string }[],
  stampsRequired: number
): CustomerWithStamps[] {
  return customers.map((c) => {
    const lastReward = rewards
      .filter((r) => r.customer_id === c.id)
      .sort((a, b) => b.created_at.localeCompare(a.created_at))[0] ?? null;

    const since = lastReward?.created_at ?? "1970-01-01T00:00:00.000Z";

    const stampCount = stamps.filter(
      (s) => s.customer_id === c.id && s.created_at > since
    ).length;

    return {
      ...c,
      stampCount,
      hasReward: stampCount >= stampsRequired,
    };
  });
}

function StarIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 20 20" fill="currentColor" aria-hidden>
      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
    </svg>
  );
}

// ── Page ────────────────────────────────────────────────────

export default async function DashboardPage() {
  const supabase = await createClient();
  const { t } = await getT();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: business } = await supabase
    .from("businesses")
    .select("*")
    .eq("owner_email", user.email!)
    .single<Business>();

  if (!business) {
    return (
      <main
        data-dark
        className="min-h-screen flex items-center justify-center bg-[#0A0A0A] text-[#F0EAE0] p-8 font-[family-name:var(--font-geist-sans)]"
      >
        <div className="text-center space-y-3">
          <p className="text-[#8A8070]">{t("dashProfileMissing")}</p>
          <form action={logout}>
            <button className="text-sm text-[#C9A96E] hover:text-[#E8D5B0] transition-colors underline">
              {t("signOut")}
            </button>
          </form>
        </div>
      </main>
    );
  }

  const [customersRes, stampsRes, rewardsRes, stampsTodayRes, rewardsMonthRes] =
    await Promise.all([
      supabase
        .from("customers")
        .select("id, name, phone, created_at")
        .order("created_at", { ascending: false }),
      supabase.from("stamps").select("customer_id, created_at"),
      supabase.from("rewards").select("customer_id, created_at"),
      supabase
        .from("stamps")
        .select("id", { count: "exact", head: true })
        .gte("created_at", startOfToday()),
      supabase
        .from("rewards")
        .select("id", { count: "exact", head: true })
        .gte("created_at", startOfThisMonth()),
    ]);

  const customers = customersRes.data ?? [];
  const stamps = stampsRes.data ?? [];
  const rewards = rewardsRes.data ?? [];
  const stampsToday = stampsTodayRes.count ?? 0;
  const rewardsThisMonth = rewardsMonthRes.count ?? 0;

  const customersWithStamps = computeCustomers(
    customers,
    stamps,
    rewards,
    business.stamps_required
  );

  const stats = [
    { label: t("statCustomers"), value: customers.length },
    { label: t("statStampsToday"), value: stampsToday },
    { label: t("statRewardsMonth"), value: rewardsThisMonth },
  ];

  return (
    <div
      data-dark
      className="min-h-screen bg-[#0A0A0A] text-[#F0EAE0] font-[family-name:var(--font-geist-sans)] antialiased"
    >
      {/* Top nav */}
      <nav className="bg-[#111111] border-b border-[#2A2520] sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-[#C9A96E] flex items-center justify-center shrink-0">
              <StarIcon className="w-4 h-4 text-[#0A0A0A]" />
            </div>
            <div>
              <span className="text-sm font-bold text-[#C9A96E]">
                {business.name}
              </span>
              <span className="ml-2 text-[10px] uppercase tracking-[0.2em] text-[#4A4540]">
                Atlas Loyalty
              </span>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <LanguageToggle />
            <Link
              href="/settings"
              className="flex items-center gap-1.5 text-xs text-[#8A8070] hover:text-[#F0EAE0] transition-colors"
            >
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.324.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 011.37.49l1.296 2.247a1.125 1.125 0 01-.26 1.431l-1.003.827c-.293.24-.438.613-.431.992a6.759 6.759 0 010 .255c-.007.378.138.75.43.99l1.005.828c.424.35.534.954.26 1.43l-1.298 2.247a1.125 1.125 0 01-1.369.491l-1.217-.456c-.355-.133-.75-.072-1.076.124a6.57 6.57 0 01-.22.128c-.331.183-.581.495-.644.869l-.213 1.28c-.09.543-.56.941-1.11.941h-2.594c-.55 0-1.02-.398-1.11-.94l-.213-1.281c-.062-.374-.312-.686-.644-.87a6.52 6.52 0 01-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 01-1.369-.49l-1.297-2.247a1.125 1.125 0 01.26-1.431l1.004-.827c.292-.24.437-.613.43-.992a6.932 6.932 0 010-.255c.007-.378-.138-.75-.43-.99l-1.004-.828a1.125 1.125 0 01-.26-1.43l1.297-2.247a1.125 1.125 0 011.37-.491l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.087.22-.128.332-.183.582-.495.644-.869l.214-1.281z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              {t("settings")}
            </Link>
            <form action={logout}>
              <button
                type="submit"
                className="text-xs text-[#8A8070] hover:text-[#F0EAE0] transition-colors"
              >
                {t("signOut")}
              </button>
            </form>
          </div>
        </div>
      </nav>

      <main className="max-w-4xl mx-auto px-6 py-8 space-y-6">
        {/* Stats row — gold top-border accent */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {stats.map(({ label, value }) => (
            <div
              key={label}
              className="rounded-2xl bg-[#161616] border border-[#2A2520] border-t-2 border-t-[#C9A96E]/70 p-5"
            >
              <p className="text-xs text-[#8A8070] font-medium uppercase tracking-wider">
                {label}
              </p>
              <p className="mt-1 text-3xl font-extrabold text-[#C9A96E] tabular-nums">
                {value}
              </p>
            </div>
          ))}
        </div>

        <StampPanel
          stampsRequired={business.stamps_required}
          businessName={business.name}
          rewardDescription={business.reward_description}
        />

        <CustomersTable
          customers={customersWithStamps}
          stampsRequired={business.stamps_required}
          businessName={business.name}
          rewardDescription={business.reward_description}
        />
      </main>
    </div>
  );
}
