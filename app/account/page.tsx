import { getSession } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/is-configured";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Cuenta",
  description: "Estado de sesión, rol y autenticación.",
};

function formatUnix(seconds?: number | null): string {
  if (!seconds) return "N/D";
  try {
    return new Date(seconds * 1000).toLocaleString("es-MX");
  } catch {
    return "N/D";
  }
}

export default async function AccountPage() {
  const configured = isSupabaseConfigured();
  const sessionData = await getSession();

  let expiresAt: number | null = null;
  if (configured) {
    const supabase = await createClient();
    const {
      data: { session },
    } = await supabase.auth.getSession();
    expiresAt = session?.expires_at ?? null;
  }

  return (
    <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 px-4 py-8">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
          Cuenta y sesión
        </h1>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
          Vista rápida para validar autenticación y rol en la demo.
        </p>
      </div>

      {!configured ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
          Supabase no está configurado. Revisa `NEXT_PUBLIC_SUPABASE_URL` y
          `NEXT_PUBLIC_SUPABASE_ANON_KEY` en `.env.local`.
        </div>
      ) : null}

      <section className="surface-card p-4">
        <dl className="grid gap-3 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-zinc-500">Sesión</dt>
            <dd className="font-medium text-zinc-900 dark:text-zinc-50">
              {sessionData.user ? "Activa" : "Sin sesión"}
            </dd>
          </div>
          <div>
            <dt className="text-zinc-500">Rol</dt>
            <dd className="font-medium text-zinc-900 dark:text-zinc-50">
              {sessionData.profile?.role ?? "N/D"}
            </dd>
          </div>
          <div>
            <dt className="text-zinc-500">Correo</dt>
            <dd className="font-medium text-zinc-900 dark:text-zinc-50">
              {sessionData.user?.email ?? sessionData.profile?.email ?? "N/D"}
            </dd>
          </div>
          <div>
            <dt className="text-zinc-500">Expira token</dt>
            <dd className="font-medium text-zinc-900 dark:text-zinc-50">
              {formatUnix(expiresAt)}
            </dd>
          </div>
        </dl>
      </section>

      {sessionData.user ? (
        <form action="/auth/signout" method="post" className="self-start">
          <button
            type="submit"
            className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white dark:bg-zinc-100 dark:text-zinc-900"
          >
            Cerrar sesión
          </button>
        </form>
      ) : (
        <div className="flex gap-3">
          <Link
            href="/login"
            className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white dark:bg-zinc-100 dark:text-zinc-900"
          >
            Iniciar sesión
          </Link>
          <Link
            href="/register"
            className="rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-700 dark:border-zinc-700 dark:text-zinc-200"
          >
            Crear cuenta
          </Link>
        </div>
      )}
    </main>
  );
}
