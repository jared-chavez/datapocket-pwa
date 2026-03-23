import { DownloadDatasetButton } from "@/components/catalog/DownloadDatasetButton";
import { getCatalogForPage } from "@/lib/catalog-source";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Catálogo · DataPocket",
  description: "Datasets públicos de prueba (renderizado en servidor).",
};

export default async function CatalogPage() {
  const { items, source } = await getCatalogForPage();

  return (
    <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 px-4 py-8">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
          Catálogo de datasets
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
          {source === "supabase" ? (
            <>
              Lista cargada en el <strong>servidor</strong> desde la tabla{" "}
              <code className="rounded bg-zinc-100 px-1 text-xs dark:bg-zinc-900">
                catalog_items
              </code>{" "}
              en Supabase (PostgreSQL). Los administradores gestionan entradas en{" "}
              <code className="rounded bg-zinc-100 px-1 text-xs dark:bg-zinc-900">
                /admin
              </code>
              .
            </>
          ) : (
            <>
              Modo sin Supabase: se usa{" "}
              <code className="rounded bg-zinc-100 px-1 text-xs dark:bg-zinc-900">
                data/catalog.json
              </code>
              . Configura{" "}
              <code className="rounded bg-zinc-100 px-1 text-xs dark:bg-zinc-900">
                .env.local
              </code>{" "}
              para el catálogo remoto.
            </>
          )}{" "}
          Descarga un archivo para analizarlo sin conexión después.
        </p>
      </div>

      <ul className="grid gap-4 md:grid-cols-2">
        {items.map((item) => (
          <li
            key={item.id}
            className="surface-card p-5"
          >
            <h2 className="font-medium text-zinc-900 dark:text-zinc-50">
              {item.title}
            </h2>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
              {item.description}
            </p>
            <p className="mt-2 break-all font-mono text-xs text-zinc-500">
              {item.sourceUrl}
            </p>
            <div className="mt-3">
              <DownloadDatasetButton item={item} />
            </div>
          </li>
        ))}
      </ul>
    </main>
  );
}
