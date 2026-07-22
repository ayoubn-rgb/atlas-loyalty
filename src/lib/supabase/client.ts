import { createBrowserClient } from "@supabase/ssr";

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL ||
      "https://lvoqezjqaviytplztwei.supabase.co",
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
      "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imx2b3FlempxYXZpeXRwbHp0d2VpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzgzMjE2NDEsImV4cCI6MjA5Mzg5NzY0MX0.tygg3D4fg68LDmpdvoUeWzWELl-H30vIU_-3lT6jQ10",
  );
}
