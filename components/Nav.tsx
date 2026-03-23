import type { SessionPayload } from "@/lib/auth/session";
import Link from "next/link";

const links = [
  { href: "/", label: "Inicio" },
  { href: "/catalog", label: "Catálogo" },
  { href: "/analyze", label: "Analizar CSV" },
  { href: "/my-data", label: "Mis datos offline" },
  { href: "/account", label: "Cuenta" },
] as const;

export function Nav({ session }: { session: SessionPayload }) {
  const isAdmin = session.profile?.role === "admin";
  const email =
    session.user?.email ?? session.profile?.email ?? null;

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-200/80 bg-white/80 backdrop-blur-md dark:border-zinc-800/80 dark:bg-zinc-950/75">
      <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <Link
          href="/"
          className="text-sm font-semibold tracking-tight text-zinc-900 dark:text-zinc-50"
        >
          DataPocket
        </Link>
        <nav className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm">
          {links.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              className="rounded-full px-2.5 py-1 text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-zinc-100"
            >
              {label}
            </Link>
          ))}
          {isAdmin ? (
            <Link
              href="/admin"
              className="rounded-full bg-emerald-100 px-2.5 py-1 font-medium text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400"
            >
              Admin
            </Link>
          ) : null}
          {session.user ? (
            <>
              {email ? (
                <span
                  className="max-w-[10rem] truncate rounded-full bg-zinc-100 px-2.5 py-1 text-xs text-zinc-500 dark:bg-zinc-900"
                  title={email}
                >
                  {email}
                </span>
              ) : null}
              <form action="/auth/signout" method="post">
                <button
                  type="submit"
                  className="rounded-full border border-zinc-300 px-2.5 py-1 text-xs font-medium text-zinc-700 transition hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-900"
                >
                  Salir
                </button>
              </form>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="rounded-full bg-zinc-900 px-2.5 py-1 font-medium text-zinc-50 dark:bg-zinc-100 dark:text-zinc-900"
              >
                Entrar
              </Link>
              <Link
                href="/register"
                className="rounded-full px-2.5 py-1 text-zinc-600 transition hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-900"
              >
                Registro
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
