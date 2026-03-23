"use client";

import { useEffect, useRef, useState } from "react";

type ConnectionState = "online" | "offline" | "syncing";

export function ConnectionStatusBanner() {
  const [status, setStatus] = useState<ConnectionState | null>(null);
  const timerRef = useRef<number | null>(null);
  const initRef = useRef<number | null>(null);

  useEffect(() => {
    const clearTimer = () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };

    const onOnline = () => {
      clearTimer();
      setStatus("syncing");
      timerRef.current = window.setTimeout(() => {
        setStatus("online");
        timerRef.current = null;
      }, 2200);
    };

    const onOffline = () => {
      clearTimer();
      setStatus("offline");
    };

    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);
    initRef.current = window.setTimeout(() => {
      setStatus(navigator.onLine ? "online" : "offline");
      initRef.current = null;
    }, 0);

    return () => {
      clearTimer();
      if (initRef.current !== null) {
        window.clearTimeout(initRef.current);
        initRef.current = null;
      }
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
    };
  }, []);

  if (!status) return null;

  if (status === "online") {
    return (
      <div className="pointer-events-none fixed bottom-3 right-3 z-50 rounded-full border border-emerald-200 bg-emerald-50/95 px-3 py-1.5 text-xs font-medium text-emerald-800 shadow-sm dark:border-emerald-900 dark:bg-emerald-950/90 dark:text-emerald-300">
        Online
      </div>
    );
  }

  if (status === "syncing") {
    return (
      <div className="fixed bottom-3 right-3 z-50 flex items-center gap-2 rounded-full border border-sky-200 bg-sky-50/95 px-3 py-1.5 text-xs font-medium text-sky-800 shadow-sm dark:border-sky-900 dark:bg-sky-950/90 dark:text-sky-300">
        <span className="inline-block h-2 w-2 animate-pulse rounded-full bg-sky-500" />
        Sincronizando conexión...
      </div>
    );
  }

  return (
    <div className="fixed bottom-3 right-3 z-50 flex items-center gap-2 rounded-full border border-amber-300 bg-amber-50/95 px-3 py-1.5 text-xs font-medium text-amber-900 shadow-sm dark:border-amber-900 dark:bg-amber-950/90 dark:text-amber-200">
      <span className="inline-block h-2 w-2 rounded-full bg-amber-500" />
      Offline: trabajando con datos locales
    </div>
  );
}
