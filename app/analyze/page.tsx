import { AnalyzeClient } from "@/components/analyze/AnalyzeClient";
import type { Metadata } from "next";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Analizar CSV · DataPocket",
  description: "Sube un CSV y genera gráficos en el cliente.",
};

function AnalyzeFallback() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <p className="text-sm text-zinc-500">Preparando analizador…</p>
    </div>
  );
}

export default function AnalyzePage() {
  return (
    <Suspense fallback={<AnalyzeFallback />}>
      <AnalyzeClient />
    </Suspense>
  );
}
