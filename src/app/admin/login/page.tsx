import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/adminAuth";
import { adminLogin } from "./actions";

export const metadata = {
  title: "Admin — Atlas Loyalty",
  robots: { index: false, follow: false },
};

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  if (await isAdmin()) redirect("/admin");
  const params = await searchParams;

  return (
    <main
      data-dark
      className="min-h-screen bg-[#0A0A0A] text-[#F0EAE0] flex items-center justify-center px-4 font-[family-name:var(--font-geist-sans)] antialiased"
    >
      <div className="w-full max-w-xs space-y-6">
        <div className="text-center space-y-2">
          <div className="w-10 h-10 mx-auto rounded-xl bg-[#C9A96E] flex items-center justify-center">
            <svg className="w-5 h-5 text-[#0A0A0A]" viewBox="0 0 20 20" fill="currentColor" aria-hidden>
              <path fillRule="evenodd" d="M10 1a4.5 4.5 0 00-4.5 4.5V9H5a2 2 0 00-2 2v6a2 2 0 002 2h10a2 2 0 002-2v-6a2 2 0 00-2-2h-.5V5.5A4.5 4.5 0 0010 1zm3 8V5.5a3 3 0 10-6 0V9h6z" clipRule="evenodd" />
            </svg>
          </div>
          <h1 className="text-lg font-bold">Admin access</h1>
          <p className="text-xs text-[#8A8070]">Atlas Loyalty control panel</p>
        </div>

        <div className="rounded-2xl bg-[#161616] border border-[#2A2520] p-6">
          {params.error && (
            <div className="mb-4 rounded-xl bg-red-950/40 border border-red-900/60 px-3 py-2.5 text-xs text-red-400">
              Wrong password.
            </div>
          )}
          <form action={adminLogin} className="space-y-4">
            <input
              name="password"
              type="password"
              required
              autoFocus
              autoComplete="off"
              placeholder="Admin password"
              className="w-full rounded-xl bg-[#0A0A0A] border border-[#2A2520] px-3 py-2.5 text-sm placeholder:text-[#8A8070]/60 focus:outline-none focus:ring-2 focus:ring-[#C9A96E]/60 focus:border-transparent"
            />
            <button
              type="submit"
              className="w-full rounded-xl bg-[#C9A96E] py-2.5 text-sm font-bold text-[#0A0A0A] hover:bg-[#d8bc85] transition-colors"
            >
              Enter
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}
