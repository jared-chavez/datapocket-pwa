import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/is-configured";
import type { User } from "@supabase/supabase-js";

export type ProfileRole = "admin" | "user";

export type SessionPayload = {
  user: User | null;
  profile: { role: ProfileRole; email: string | null } | null;
};

export async function getSession(): Promise<SessionPayload> {
  if (!isSupabaseConfigured()) {
    return { user: null, profile: null };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { user: null, profile: null };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role, email")
    .eq("id", user.id)
    .maybeSingle();

  const role: ProfileRole = profile?.role === "admin" ? "admin" : "user";

  return {
    user,
    profile: {
      role,
      email: profile?.email ?? user.email ?? null,
    },
  };
}

export async function requireAuth(): Promise<SessionPayload & { user: User }> {
  const session = await getSession();
  if (!session.user) {
    const { redirect } = await import("next/navigation");
    redirect("/login");
  }
  return session as SessionPayload & { user: User };
}

export async function requireAdmin(): Promise<
  SessionPayload & { user: User; profile: { role: "admin"; email: string | null } }
> {
  const session = await requireAuth();
  if (session.profile?.role !== "admin") {
    const { redirect } = await import("next/navigation");
    redirect("/");
  }
  return session as SessionPayload & {
    user: User;
    profile: { role: "admin"; email: string | null };
  };
}
