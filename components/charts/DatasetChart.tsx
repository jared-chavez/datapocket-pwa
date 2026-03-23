"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { ChartPoint } from "@/lib/types";

type Props = {
  data: ChartPoint[];
  valueLabel?: string;
};

export default function DatasetChart({ data, valueLabel = "Valor" }: Props) {
  if (data.length === 0) {
    return (
      <p className="text-sm text-zinc-500 dark:text-zinc-400">
        No hay datos para graficar con las columnas elegidas.
      </p>
    );
  }

  return (
    <div className="h-72 w-full min-w-0">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          margin={{ top: 8, right: 8, left: 0, bottom: 64 }}
        >
          <CartesianGrid strokeDasharray="3 3" className="stroke-zinc-200 dark:stroke-zinc-700" />
          <XAxis
            dataKey="label"
            angle={-35}
            textAnchor="end"
            height={72}
            interval={0}
            tick={{ fontSize: 10, fill: "currentColor" }}
            className="text-zinc-600 dark:text-zinc-400"
          />
          <YAxis tick={{ fontSize: 11 }} className="text-zinc-600 dark:text-zinc-400" />
          <Tooltip
            contentStyle={{
              borderRadius: "8px",
              border: "1px solid rgb(228 228 231)",
              fontSize: "12px",
            }}
            formatter={(value) => [
              value ?? "—",
              valueLabel,
            ]}
          />
          <Bar dataKey="value" fill="rgb(24 24 27)" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
