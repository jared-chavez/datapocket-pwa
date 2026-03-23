import Link from "next/link";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-8 px-4 py-10">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-indigo-600 dark:text-indigo-400">
          PWA · Entrega académica
        </p>
        <h1 className="mt-2 text-4xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-5xl">
          DataPocket
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-zinc-600 dark:text-zinc-400">
          Carga CSVs pequeños, explora un catálogo de datasets (PostgreSQL/Supabase +
          SSR) y genera gráficos en el navegador (CSR). Los archivos que guardes
          quedan en el dispositivo (IndexedDB) para usarlos sin internet. Las
          cuentas usan Supabase Auth; el rol <span className="font-medium">admin</span>{" "}
          gestiona el catálogo remoto.
        </p>
      </div>

      <ul className="grid gap-3 sm:grid-cols-2">
        <li>
          <Link
            href="/catalog"
            className="surface-card block p-5 transition hover:-translate-y-0.5 hover:border-zinc-300 dark:hover:border-zinc-700"
          >
            <span className="text-sm font-medium text-zinc-900 dark:text-zinc-50">
              Catálogo (SSR)
            </span>
            <span className="mt-1 block text-xs text-zinc-500">
              Lista renderizada en el servidor
            </span>
          </Link>
        </li>
        <li>
          <Link
            href="/analyze"
            className="surface-card block p-5 transition hover:-translate-y-0.5 hover:border-zinc-300 dark:hover:border-zinc-700"
          >
            <span className="text-sm font-medium text-zinc-900 dark:text-zinc-50">
              Analizar CSV (CSR)
            </span>
            <span className="mt-1 block text-xs text-zinc-500">
              Gráficos dinámicos en el cliente
            </span>
          </Link>
        </li>
        <li>
          <Link
            href="/login"
            className="surface-card block p-5 transition hover:-translate-y-0.5 hover:border-zinc-300 dark:hover:border-zinc-700"
          >
            <span className="text-sm font-medium text-zinc-900 dark:text-zinc-50">
              Cuenta
            </span>
            <span className="mt-1 block text-xs text-zinc-500">
              Entrar / registro (usuarios y admin)
            </span>
          </Link>
        </li>
        <li className="sm:col-span-2">
          <Link
            href="/my-data"
            className="surface-card block p-5 transition hover:-translate-y-0.5 hover:border-zinc-300 dark:hover:border-zinc-700"
          >
            <span className="text-sm font-medium text-zinc-900 dark:text-zinc-50">
              Mis datos offline
            </span>
            <span className="mt-1 block text-xs text-zinc-500">
              IndexedDB: datasets guardados en este teléfono
            </span>
          </Link>
        </li>
      </ul>
    </main>
  );
}
