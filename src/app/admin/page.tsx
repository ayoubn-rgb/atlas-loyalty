import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/adminAuth";
import { createAdminClient } from "@/lib/supabase/admin";
import { adminLogout } from "./login/actions";
import { setBusinessDisabled } from "./actions";

export const metadata = {
  title: "Admin — Atlas Loyalty",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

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

function daysAgo(n: number): string {
  return new Date(Date.now() - n * 24 * 60 * 60 * 1000).toISOString();
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

type BusinessRow = {
  id: string;
  name: string;
  owner_email: string;
  created_at: string;
  disabled?: boolean;
  customerCount: number;
  stampCount: number;
  lastStampAt: string | null;
};

// ── Page ────────────────────────────────────────────────────

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  if (!(await isAdmin())) redirect("/admin/login");
  const params = await searchParams;

  const supabase = createAdminClient();

  const [
    businessesRes,
    customersRes,
    stampsRes,
    stampsTodayRes,
    rewardsMonthRes,
  ] = await Promise.all([
    supabase
      .from("businesses")
      .select("*")
      .order("created_at", { ascending: false }),
    supabase.from("customers").select("id, business_id"),
    supabase.from("stamps").select("business_id, created_at"),
    supabase
      .from("stamps")
      .select("id", { count: "exact", head: true })
      .gte("created_at", startOfToday()),
    supabase
      .from("rewards")
      .select("id", { count: "exact", head: true })
      .gte("created_at", startOfThisMonth()),
  ]);

  // Surface service-role auth failures (e.g. wrong SUPABASE_SERVICE_ROLE_KEY)
  // instead of silently rendering zeros — a 401 here would otherwise look
  // like "no businesses" and send you debugging the wrong thing.
  const supabaseErrors = [
    businessesRes.error,
    customersRes.error,
    stampsRes.error,
    stampsTodayRes.error,
    rewardsMonthRes.error,
  ].filter(Boolean);
  const fatalError = supabaseErrors[0]?.message ?? null;

  const businesses = businessesRes.data ?? [];
  const customers = customersRes.data ?? [];
  const stamps = stampsRes.data ?? [];
  const activeSince = daysAgo(30);

  const rows: BusinessRow[] = businesses.map((b) => {
    const businessStamps = stamps.filter((s) => s.business_id === b.id);
    const lastStampAt =
      businessStamps.length > 0
        ? businessStamps.reduce(
            (max, s) => (s.created_at > max ? s.created_at : max),
            businessStamps[0].created_at
          )
        : null;
    return {
      id: b.id,
      name: b.name,
      owner_email: b.owner_email,
      created_at: b.created_at,
      disabled: b.disabled === true,
      customerCount: customers.filter((c) => c.business_id === b.id).length,
      stampCount: businessStamps.length,
      lastStampAt,
    };
  });

  const stats = [
    { label: "Businesses", value: businesses.length },
    { label: "Customers", value: customers.length },
    { label: "Stamps today", value: stampsTodayRes.count ?? 0 },
    { label: "Rewards this month", value: rewardsMonthRes.count ?? 0 },
  ];

  return (
    <div
      data-dark
      className="min-h-screen bg-[#0A0A0A] text-[#F0EAE0] font-[family-name:var(--font-geist-sans)] antialiased"
    >
      {/* Header */}
      <nav className="bg-[#0A0A0A]/85 backdrop-blur-md border-b border-[#2A2520] sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-[#C9A96E] flex items-center justify-center">
              <svg className="w-4 h-4 text-[#0A0A0A]" viewBox="0 0 20 20" fill="currentColor" aria-hidden>
                <path fillRule="evenodd" d="M10 1a4.5 4.5 0 00-4.5 4.5V9H5a2 2 0 00-2 2v6a2 2 0 002 2h10a2 2 0 002-2v-6a2 2 0 00-2-2h-.5V5.5A4.5 4.5 0 0010 1zm3 8V5.5a3 3 0 10-6 0V9h6z" clipRule="evenodd" />
              </svg>
            </div>
            <div>
              <span className="text-sm font-bold">Atlas Loyalty</span>
              <span className="ml-2 text-xs text-[#C9A96E] uppercase tracking-[0.2em]">
                Admin
              </span>
            </div>
          </div>
          <form action={adminLogout}>
            <button
              type="submit"
              className="text-xs text-[#8A8070] hover:text-[#F0EAE0] transition-colors"
            >
              Sign out
            </button>
          </form>
        </div>
      </nav>

      <main className="max-w-5xl mx-auto px-6 py-10 space-y-8">
        {params.error && (
          <div className="rounded-xl bg-red-950/40 border border-red-900/60 px-4 py-3 text-sm text-red-400">
            {params.error}
          </div>
        )}

        {fatalError && (
          <div className="rounded-xl bg-red-950/40 border border-red-900/60 px-4 py-3 text-sm text-red-400 space-y-1">
            <p className="font-semibold">Supabase query failed</p>
            <p className="text-red-300/80">{fatalError}</p>
            <p className="text-xs text-red-300/60">
              Common cause: <code>SUPABASE_SERVICE_ROLE_KEY</code> in{" "}
              <code>.env.local</code> is missing, wrong, or expired. Grab the
              current value from Supabase Dashboard → Settings → API →
              service_role secret, then restart the dev server.
            </p>
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {stats.map(({ label, value }) => (
            <div
              key={label}
              className="rounded-2xl bg-[#161616] border border-[#2A2520] p-5"
            >
              <p className="text-xs text-[#8A8070] font-medium">{label}</p>
              <p className="mt-1 text-3xl font-extrabold text-[#C9A96E] tabular-nums">
                {value}
              </p>
            </div>
          ))}
        </div>

        {/* Businesses table */}
        <div className="rounded-2xl bg-[#161616] border border-[#2A2520] overflow-hidden">
          <div className="px-6 py-4 border-b border-[#2A2520]">
            <h2 className="text-sm font-semibold">
              Businesses{" "}
              <span className="text-[#8A8070] font-normal">
                ({businesses.length})
              </span>
            </h2>
          </div>

          {rows.length === 0 ? (
            <div className="px-6 py-12 text-center text-sm text-[#8A8070]">
              No businesses yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-[#2A2520] text-left text-xs font-medium uppercase tracking-wide text-[#8A8070]">
                    <th className="py-3 pl-6 pr-3">Business</th>
                    <th className="px-3 py-3">Customers</th>
                    <th className="px-3 py-3">Stamps</th>
                    <th className="px-3 py-3">Joined</th>
                    <th className="px-3 py-3">Status</th>
                    <th className="py-3 pl-3 pr-6 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#2A2520]/60">
                  {rows.map((b) => {
                    const isActive =
                      b.lastStampAt !== null && b.lastStampAt >= activeSince;
                    return (
                      <tr key={b.id} className="hover:bg-[#0A0A0A]/40 transition-colors">
                        <td className="py-3.5 pl-6 pr-3">
                          <p className="text-sm font-medium">{b.name}</p>
                          <p className="text-xs text-[#8A8070] mt-0.5">
                            {b.owner_email}
                          </p>
                        </td>
                        <td className="px-3 py-3.5 text-sm tabular-nums">
                          {b.customerCount}
                        </td>
                        <td className="px-3 py-3.5 text-sm tabular-nums">
                          {b.stampCount}
                        </td>
                        <td className="px-3 py-3.5 text-xs text-[#8A8070]">
                          {formatDate(b.created_at)}
                        </td>
                        <td className="px-3 py-3.5">
                          {b.disabled ? (
                            <span className="inline-flex rounded-full bg-red-950/50 border border-red-900/60 px-2.5 py-0.5 text-xs font-medium text-red-400">
                              Disabled
                            </span>
                          ) : isActive ? (
                            <span className="inline-flex rounded-full bg-[#C9A96E]/10 border border-[#C9A96E]/40 px-2.5 py-0.5 text-xs font-medium text-[#C9A96E]">
                              Active
                            </span>
                          ) : (
                            <span className="inline-flex rounded-full bg-[#0A0A0A] border border-[#2A2520] px-2.5 py-0.5 text-xs font-medium text-[#8A8070]">
                              Inactive
                            </span>
                          )}
                        </td>
                        <td className="py-3.5 pl-3 pr-6 text-right">
                          <form
                            action={setBusinessDisabled.bind(
                              null,
                              b.id,
                              !b.disabled
                            )}
                          >
                            <button
                              type="submit"
                              className={`rounded-lg px-3 py-1.5 text-xs font-medium border transition-colors ${
                                b.disabled
                                  ? "border-[#C9A96E]/40 text-[#C9A96E] hover:bg-[#C9A96E]/10"
                                  : "border-red-900/60 text-red-400 hover:bg-red-950/40"
                              }`}
                            >
                              {b.disabled ? "Reactivate" : "Deactivate"}
                            </button>
                          </form>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <p className="text-xs text-[#8A8070]">
          Inactive = no stamps in the last 30 days. Disabled businesses keep
          their data; run{" "}
          <code className="text-[#C9A96E]">supabase/admin_disabled_column.sql</code>{" "}
          once to enable the flag.
        </p>
      </main>
    </div>
  );
}
