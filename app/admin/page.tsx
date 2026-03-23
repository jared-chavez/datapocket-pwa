import { AdminCreateForm } from "@/components/admin/AdminCreateForm";
import { AdminUploadCsvForm } from "@/components/admin/AdminUploadCsvForm";
import {
  deleteCatalogItem,
  toggleCatalogPublished,
} from "@/lib/actions/catalog";
import { getCatalogItemsAdmin } from "@/lib/catalog-source";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Administración",
  description: "Gestionar catálogo remoto (rol admin).",
};

export default async function AdminPage() {
  const rows = await getCatalogItemsAdmin();

  return (
    <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-8 px-4 py-8">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
          Panel admin
        </h1>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
          Solo usuarios con rol <span className="font-medium">admin</span> en{" "}
          <code className="rounded bg-zinc-100 px-1 text-xs dark:bg-zinc-900">
            profiles
          </code>{" "}
          pueden editar el catálogo en Supabase.
        </p>
        <p className="mt-2 text-xs text-zinc-500">
          Para promover un usuario:{" "}
          <code className="rounded bg-zinc-100 px-1 dark:bg-zinc-900">
            update public.profiles set role = &apos;admin&apos; where email =
            &apos;…&apos;;
          </code>
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <AdminCreateForm />
        <AdminUploadCsvForm />
      </div>

      <section className="flex flex-col gap-3">
        <h2 className="text-sm font-medium text-zinc-900 dark:text-zinc-50">
          Datasets en catálogo
        </h2>
        {rows.length === 0 ? (
          <p className="text-sm text-zinc-500">No hay filas en la tabla.</p>
        ) : (
          <ul className="flex flex-col gap-3">
            {rows.map((row) => (
              <li
                key={row.slug}
                className="surface-card flex flex-col gap-3 p-4 sm:flex-row sm:items-start sm:justify-between"
              >
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-zinc-900 dark:text-zinc-50">
                    {row.title}{" "}
                    <span className="text-xs font-normal text-zinc-500">
                      ({row.slug})
                    </span>
                  </p>
                  <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                    {row.description}
                  </p>
                  <p className="mt-2 break-all font-mono text-xs text-zinc-500">
                    {row.source_url}
                  </p>
                  <p className="mt-1 text-xs text-zinc-500">
                    Orden: {row.sort_order} ·{" "}
                    {row.published ? "Publicado" : "Oculto"}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <form action={toggleCatalogPublished}>
                    <input type="hidden" name="slug" value={row.slug} />
                    <input
                      type="hidden"
                      name="published"
                      value={row.published ? "false" : "true"}
                    />
                    <button
                      type="submit"
                      className="rounded-lg border border-zinc-300 px-3 py-1.5 text-xs font-medium text-zinc-800 dark:border-zinc-600 dark:text-zinc-200"
                    >
                      {row.published ? "Ocultar" : "Publicar"}
                    </button>
                  </form>
                  <form action={deleteCatalogItem}>
                    <input type="hidden" name="slug" value={row.slug} />
                    <button
                      type="submit"
                      className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-700 dark:border-red-900 dark:text-red-400"
                    >
                      Eliminar
                    </button>
                  </form>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <p className="text-sm text-zinc-500">
        <Link href="/catalog" className="underline">
          Ver catálogo público
        </Link>
      </p>
    </main>
  );
}
