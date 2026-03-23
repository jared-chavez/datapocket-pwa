"use client";

import dynamic from "next/dynamic";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  aggregateSumByCategory,
  columnKinds,
  parseCsv,
  type ParsedTable,
} from "@/lib/csv-utils";
import { deleteDataset, getDataset, saveDataset } from "@/lib/offline-db";
import type { ChartPoint } from "@/lib/types";
import Link from "next/link";

const DatasetChart = dynamic(() => import("@/components/charts/DatasetChart"), {
  ssr: false,
  loading: () => (
    <p className="text-sm text-zinc-500">Cargando gráfico…</p>
  ),
});

function buildChartData(
  table: ParsedTable,
  categoryKey: string,
  valueKey: string,
): ChartPoint[] {
  return aggregateSumByCategory(table.rows, categoryKey, valueKey);
}

export function AnalyzeClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const savedId = searchParams.get("saved");

  const [table, setTable] = useState<ParsedTable | null>(null);
  const [title, setTitle] = useState<string>("Análisis");
  const [sourceNote, setSourceNote] = useState<string | null>(null);
  const [categoryKey, setCategoryKey] = useState<string>("");
  const [valueKey, setValueKey] = useState<string>("");
  const [error, setError] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [wakeLockActive, setWakeLockActive] = useState(false);
  const [notificationPermission, setNotificationPermission] = useState<
    NotificationPermission | "unsupported"
  >("default");
  const wakeLockRef = useRef<WakeLockSentinel | null>(null);

  const kinds = useMemo(() => {
    if (!table) return { numeric: [] as string[], categorical: [] as string[] };
    return columnKinds(table.rows, table.headers);
  }, [table]);

  const chartData = useMemo(() => {
    if (!table || !categoryKey || !valueKey) return [];
    return buildChartData(table, categoryKey, valueKey);
  }, [table, categoryKey, valueKey]);
  const isWideChart = chartData.length >= 10;

  const applyDefaults = useCallback((t: ParsedTable) => {
    const k = columnKinds(t.rows, t.headers);
    const cat = k.categorical[0] ?? t.headers[0];
    const num = k.numeric[0] ?? t.headers.find((h) => h !== cat) ?? t.headers[0];
    setCategoryKey(cat);
    setValueKey(num);
  }, []);

  const requestWakeLock = useCallback(async () => {
    if (typeof window === "undefined") return;
    const nav = navigator as Navigator & {
      wakeLock?: { request: (type: "screen") => Promise<WakeLockSentinel> };
    };
    if (!nav.wakeLock || document.visibilityState !== "visible") return;
    try {
      const sentinel = await nav.wakeLock.request("screen");
      wakeLockRef.current = sentinel;
      setWakeLockActive(true);
      sentinel.addEventListener("release", () => {
        if (wakeLockRef.current === sentinel) {
          wakeLockRef.current = null;
        }
        setWakeLockActive(false);
      });
    } catch {
      setWakeLockActive(false);
    }
  }, []);

  const releaseWakeLock = useCallback(async () => {
    if (!wakeLockRef.current) return;
    try {
      await wakeLockRef.current.release();
    } catch {
      // ignore release errors
    } finally {
      wakeLockRef.current = null;
      setWakeLockActive(false);
    }
  }, []);

  const runAnalysisTask = useCallback(
    async (task: () => Promise<void>) => {
      setIsAnalyzing(true);
      await requestWakeLock();
      try {
        await task();
      } finally {
        setIsAnalyzing(false);
        await releaseWakeLock();
      }
    },
    [releaseWakeLock, requestWakeLock],
  );

  const notifyAnalysisDone = useCallback((datasetTitle: string, rows: number) => {
    if (typeof window === "undefined" || !("Notification" in window)) return;
    if (Notification.permission !== "granted") return;
    const body =
      rows > 0
        ? `${datasetTitle}: ${rows} filas listas para explorar.`
        : `${datasetTitle}: el análisis terminó correctamente.`;
    try {
      const notification = new Notification("El análisis de tu dataset ha terminado", {
        body,
        icon: "/icon",
      });
      notification.onclick = () => {
        window.focus();
        notification.close();
      };
    } catch {
      // ignore notification runtime errors
    }
  }, []);

  async function requestNotificationPermission() {
    if (typeof window === "undefined" || !("Notification" in window)) {
      setNotificationPermission("unsupported");
      return;
    }
    try {
      const result = await Notification.requestPermission();
      setNotificationPermission(result);
    } catch {
      setNotificationPermission("default");
    }
  }

  useEffect(() => {
    const id = window.setTimeout(() => {
      if (typeof window === "undefined" || !("Notification" in window)) {
        setNotificationPermission("unsupported");
        return;
      }
      setNotificationPermission(Notification.permission);
    }, 0);
    return () => {
      window.clearTimeout(id);
    };
  }, []);

  useEffect(() => {
    if (!savedId) return;
    let cancelled = false;
    void runAnalysisTask(async () => {
      setError(null);
      const stored = await getDataset(savedId);
      if (cancelled || !stored) {
        if (!cancelled && !stored) setError("No se encontró el dataset guardado.");
        return;
      }
      const t = parseCsv(stored.csvText);
      if (cancelled) return;
      setTable(t);
      setTitle(stored.title);
      setSourceNote("Cargado desde almacenamiento local (offline).");
      applyDefaults(t);
      notifyAnalysisDone(stored.title, t.rows.length);
    });
    return () => {
      cancelled = true;
    };
  }, [savedId, applyDefaults, notifyAnalysisDone, runAnalysisTask]);

  useEffect(() => {
    if (!isWideChart || typeof window === "undefined") return;
    let active = true;
    const orientationApi = screen.orientation as ScreenOrientation & {
      lock?: (orientation: "landscape") => Promise<void>;
      unlock?: () => void;
    };

    void (async () => {
      if (!orientationApi?.lock) return;
      try {
        await orientationApi.lock("landscape");
      } catch {
        return;
      }
      if (!active) {
        try {
          orientationApi.unlock?.();
        } catch {
          // ignore
        }
      }
    })();

    return () => {
      active = false;
      try {
        orientationApi?.unlock?.();
      } catch {
        // ignore unsupported unlock
      }
    };
  }, [isWideChart]);

  useEffect(() => {
    return () => {
      void releaseWakeLock();
    };
  }, [releaseWakeLock]);

  async function onFile(file: File) {
    await runAnalysisTask(async () => {
      setError(null);
      setSourceNote(null);
      const text = await file.text();
      const t = parseCsv(text);
      setTable(t);
      setTitle(file.name);
      applyDefaults(t);
      const id = `upload-${crypto.randomUUID()}`;
      await saveDataset({
        id,
        title: file.name,
        csvText: text,
        savedAt: Date.now(),
        source: "upload",
      });
      setSourceNote("Guardado en este dispositivo para consultarlo sin red.");
      router.replace(`/analyze?saved=${encodeURIComponent(id)}`);
      notifyAnalysisDone(file.name, t.rows.length);
    });
  }

  async function removeCurrent() {
    if (!savedId) return;
    await deleteDataset(savedId);
    setTable(null);
    setTitle("Análisis");
    setSourceNote(null);
    router.replace("/analyze");
  }

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-6 px-4 py-8">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
          Analizar CSV
        </h1>
        <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
          Sube un archivo o abre uno guardado desde{" "}
          <Link href="/my-data" className="font-medium underline">
            Mis datos offline
          </Link>
          . Las gráficas se renderizan en el cliente.
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
          <span className="rounded-full bg-zinc-100 px-2.5 py-1 font-medium text-zinc-700 dark:bg-zinc-900 dark:text-zinc-300">
            Análisis: {isAnalyzing ? "en curso" : "en espera"}
          </span>
          <span className="rounded-full bg-zinc-100 px-2.5 py-1 font-medium text-zinc-700 dark:bg-zinc-900 dark:text-zinc-300">
            Wake Lock: {wakeLockActive ? "activo" : "inactivo"}
          </span>
          {isWideChart ? (
            <span className="rounded-full bg-zinc-100 px-2.5 py-1 font-medium text-zinc-700 dark:bg-zinc-900 dark:text-zinc-300">
              Landscape automático: activo
            </span>
          ) : null}
          <span className="text-zinc-500 dark:text-zinc-400">
            Notificaciones:
            {" "}
            <span className="font-medium">
              {notificationPermission === "granted"
                ? "activadas"
                : notificationPermission === "denied"
                  ? "bloqueadas"
                  : notificationPermission === "unsupported"
                    ? "no soportadas"
                    : "pendientes"}
            </span>
          </span>
          {notificationPermission === "default" ? (
            <button
              type="button"
              onClick={() => void requestNotificationPermission()}
              className="rounded-md border border-zinc-300 px-2.5 py-1 text-xs font-medium text-zinc-700 dark:border-zinc-700 dark:text-zinc-300"
            >
              Activar notificaciones
            </button>
          ) : null}
        </div>
      </div>

      <label className="surface-card flex cursor-pointer flex-col gap-2 border-dashed px-4 py-6 dark:border-zinc-700">
        <span className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
          Archivo .csv
        </span>
        <input
          type="file"
          accept=".csv,text/csv"
          className="text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-zinc-900 file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-white dark:file:bg-zinc-100 dark:file:text-zinc-900"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void onFile(f);
          }}
        />
      </label>

      {error ? (
        <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
      ) : null}

      {table ? (
        <>
          <div className="surface-card p-4">
            <h2 className="text-sm font-medium text-zinc-900 dark:text-zinc-50">
              {title}
            </h2>
            {sourceNote ? (
              <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                {sourceNote}
              </p>
            ) : null}
            <p className="mt-2 text-xs text-zinc-500">
              {table.rows.length} filas · {table.headers.length} columnas
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-2">
              <label className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
                Eje / categoría
              </label>
              <select
                className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
                value={categoryKey}
                onChange={(e) => setCategoryKey(e.target.value)}
              >
                {table.headers.map((h) => (
                  <option key={h} value={h}>
                    {h}
                    {kinds.categorical.includes(h) ? " (texto)" : ""}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
                Valor numérico (suma por categoría)
              </label>
              <select
                className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
                value={valueKey}
                onChange={(e) => setValueKey(e.target.value)}
              >
                {table.headers.map((h) => (
                  <option key={h} value={h}>
                    {h}
                    {kinds.numeric.includes(h) ? " (número)" : ""}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="surface-card p-4">
            <h3 className="text-sm font-medium text-zinc-900 dark:text-zinc-50">
              Gráfico de barras (CSR)
            </h3>
            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
              Se agrupan filas por la categoría elegida y se suma el valor
              numérico (máx. 24 categorías).
            </p>
            <div className="mt-4">
              <DatasetChart data={chartData} valueLabel={valueKey} />
            </div>
          </div>

          {savedId ? (
            <button
              type="button"
              onClick={() => void removeCurrent()}
              className="self-start text-sm text-red-600 underline dark:text-red-400"
            >
              Quitar este dataset del almacenamiento local
            </button>
          ) : null}
        </>
      ) : (
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          Aún no hay datos. Sube un CSV o elige uno en Mis datos offline.
        </p>
      )}
    </div>
  );
}
