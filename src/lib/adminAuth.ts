import { createHmac } from "crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE = "admin_session";

// The cookie stores an HMAC derived from ADMIN_PASSWORD rather than a
// constant value — a fixed value like "1" could be forged by anyone.
// httpOnly + this token means only someone who knew the password (via
// the login form) can hold a valid session.
export function adminToken(): string {
  const secret = process.env.ADMIN_PASSWORD;
  if (!secret) return "";
  return createHmac("sha256", secret)
    .update("atlas-loyalty-admin-session-v1")
    .digest("hex");
}

export async function isAdmin(): Promise<boolean> {
  const token = adminToken();
  if (!token) return false;
  const cookieStore = await cookies();
  return cookieStore.get(ADMIN_COOKIE)?.value === token;
}
