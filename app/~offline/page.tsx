import Link from "next/link";

export default function OfflinePage() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-start gap-4 px-4 py-10">
      <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
        Estás sin conexión
      </h1>
      <p className="max-w-lg text-sm text-zinc-600 dark:text-zinc-400">
        Puedes seguir usando DataPocket con los datasets que ya guardaste en este
        dispositivo.
      </p>
      <Link
        href="/my-data"
        className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white dark:bg-zinc-100 dark:text-zinc-900"
      >
        Ir a Mis datos offline
      </Link>
    </main>
  );
}
