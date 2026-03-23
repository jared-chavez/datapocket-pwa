"use client";

import { useState } from "react";
import type { CatalogDataset } from "@/lib/types";
import { saveDataset } from "@/lib/offline-db";

type Props = {
  item: CatalogDataset;
};

export function DownloadDatasetButton({ item }: Props) {
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">(
    "idle",
  );
  const [message, setMessage] = useState<string | null>(null);

  async function handleDownload() {
    setStatus("loading");
    setMessage(null);
    try {
      const res = await fetch(item.sourceUrl);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const csvText = await res.text();
      const id = `catalog-${item.id}`;
      await saveDataset({
        id,
        title: item.title,
        csvText,
        savedAt: Date.now(),
        source: "catalog",
      });
      setStatus("done");
      setMessage("Guardado para uso offline");
    } catch {
      setStatus("error");
      setMessage("Sin conexión o error al descargar");
    }
  }

  return (
    <div className="flex flex-col items-start gap-1 sm:flex-row sm:items-center sm:gap-3">
      <button
        type="button"
        onClick={handleDownload}
        disabled={status === "loading"}
        className="rounded-lg bg-zinc-900 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-zinc-800 disabled:opacity-60 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
      >
        {status === "loading" ? "Descargando…" : "Descargar y guardar offline"}
      </button>
      {message ? (
        <span
          className={
            status === "error"
              ? "text-xs text-red-600 dark:text-red-400"
              : "text-xs text-emerald-700 dark:text-emerald-400"
          }
        >
          {message}
        </span>
      ) : null}
    </div>
  );
}
