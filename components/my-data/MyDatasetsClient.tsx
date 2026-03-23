"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { deleteDataset, listDatasets } from "@/lib/offline-db";
import type { StoredDataset } from "@/lib/types";

function formatDate(ts: number) {
  try {
    return new Intl.DateTimeFormat("es", {
      dateStyle: "short",
      timeStyle: "short",
    }).format(new Date(ts));
  } catch {
    return new Date(ts).toLocaleString();
  }
}

export function MyDatasetsClient() {
  const [items, setItems] = useState<StoredDataset[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const list = await listDatasets();
      if (cancelled) return;
      setItems(list);
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  async function remove(id: string) {
    await deleteDataset(id);
    const list = await listDatasets();
    setItems(list);
  }

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-6 px-4 py-8">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
          Mis datos offline
        </h1>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
          Datasets guardados en este dispositivo (IndexedDB). Podrás abrirlos sin
          conexión una vez descargados o subidos.
        </p>
      </div>

      {loading ? (
        <p className="text-sm text-zinc-500">Cargando…</p>
      ) : items.length === 0 ? (
        <div className="surface-card p-6">
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            No hay datasets guardados.{" "}
            <Link href="/catalog" className="font-medium underline">
              Descarga uno del catálogo
            </Link>{" "}
            o{" "}
            <Link href="/analyze" className="font-medium underline">
              sube un CSV
            </Link>
            .
          </p>
        </div>
      ) : (
        <ul className="flex flex-col gap-3">
          {items.map((ds) => (
            <li
              key={ds.id}
              className="surface-card flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <p className="font-medium text-zinc-900 dark:text-zinc-50">
                  {ds.title}
                </p>
                <p className="text-xs text-zinc-500">
                  {ds.source === "catalog" ? "Desde catálogo" : "Subida"} ·{" "}
                  {formatDate(ds.savedAt)}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Link
                  href={`/analyze?saved=${encodeURIComponent(ds.id)}`}
                  className="rounded-lg bg-zinc-900 px-3 py-1.5 text-xs font-medium text-white dark:bg-zinc-100 dark:text-zinc-900"
                >
                  Abrir y graficar
                </Link>
                <button
                  type="button"
                  onClick={() => void remove(ds.id)}
                  className="rounded-lg border border-zinc-300 px-3 py-1.5 text-xs font-medium text-zinc-700 dark:border-zinc-600 dark:text-zinc-300"
                >
                  Eliminar
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
