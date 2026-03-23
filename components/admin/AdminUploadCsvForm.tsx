"use client";

import {
  type CatalogFormState,
  uploadCatalogCsvToStorage,
} from "@/lib/actions/catalog";
import { useActionState } from "react";

const initialState: CatalogFormState = { error: null };

export function AdminUploadCsvForm() {
  const [state, formAction, pending] = useActionState(
    uploadCatalogCsvToStorage,
    initialState,
  );

  return (
    <form action={formAction} className="surface-card flex flex-col gap-3 p-4">
      <h2 className="text-sm font-medium text-zinc-900 dark:text-zinc-50">
        Subir CSV a Supabase Storage
      </h2>
      <p className="text-xs text-zinc-500 dark:text-zinc-400">
        El archivo se sube al bucket
        {" "}
        <code className="rounded bg-zinc-100 px-1 dark:bg-zinc-900">datasets</code>
        {" "}
        y se crea/actualiza un registro en
        {" "}
        <code className="rounded bg-zinc-100 px-1 dark:bg-zinc-900">catalog_items</code>.
      </p>
      {state.error ? (
        <p className="text-sm text-red-600 dark:text-red-400">{state.error}</p>
      ) : null}

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="flex flex-col gap-1">
          <label className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
            Slug (URL)
          </label>
          <input
            name="slug"
            placeholder="dataset-storage"
            className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
          />
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
            Orden
          </label>
          <input
            name="sort_order"
            type="number"
            defaultValue={20}
            className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
          />
        </div>
      </div>

      <div className="flex flex-col gap-1">
        <label className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
          Título
        </label>
        <input
          name="title"
          required
          className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
        />
      </div>

      <div className="flex flex-col gap-1">
        <label className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
          Descripción
        </label>
        <textarea
          name="description"
          rows={2}
          className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
        />
      </div>

      <div className="flex flex-col gap-1">
        <label className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
          Archivo CSV
        </label>
        <input
          name="csv_file"
          type="file"
          accept=".csv,text/csv"
          required
          className="text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-zinc-900 file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-white dark:file:bg-zinc-100 dark:file:text-zinc-900"
        />
      </div>

      <label className="flex items-center gap-2 text-sm text-zinc-700 dark:text-zinc-300">
        <input name="published" type="checkbox" defaultChecked className="rounded" />
        Publicado (visible en catálogo)
      </label>

      <button
        type="submit"
        disabled={pending}
        className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900"
      >
        {pending ? "Subiendo..." : "Subir CSV y registrar"}
      </button>
    </form>
  );
}
