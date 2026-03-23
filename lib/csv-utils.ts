import Papa from "papaparse";

export type ParsedTable = {
  headers: string[];
  rows: Record<string, unknown>[];
};

export function parseCsv(text: string): ParsedTable {
  const result = Papa.parse<Record<string, unknown>>(text, {
    header: true,
    skipEmptyLines: true,
    dynamicTyping: true,
    transformHeader: (h) => h.trim(),
  });

  const rows = result.data.filter((row) =>
    Object.values(row).some((v) => v !== "" && v !== null && v !== undefined),
  );

  const headers =
    result.meta.fields?.map((h) => h.trim()).filter(Boolean) ??
    (rows[0] ? Object.keys(rows[0]) : []);

  return { headers, rows };
}

function isNumeric(value: unknown): boolean {
  if (typeof value === "number" && !Number.isNaN(value)) return true;
  if (typeof value === "string" && value.trim() !== "") {
    const n = Number(value.replace(",", "."));
    return !Number.isNaN(n);
  }
  return false;
}

export function columnKinds(
  rows: Record<string, unknown>[],
  headers: string[],
): { numeric: string[]; categorical: string[] } {
  const numeric: string[] = [];
  const categorical: string[] = [];

  for (const key of headers) {
    let numCount = 0;
    let total = 0;
    for (const row of rows.slice(0, 80)) {
      const v = row[key];
      total++;
      if (isNumeric(v)) numCount++;
    }
    if (total > 0 && numCount / total >= 0.7) {
      numeric.push(key);
    } else {
      categorical.push(key);
    }
  }

  return { numeric, categorical };
}

function toNumber(value: unknown): number {
  if (typeof value === "number" && !Number.isNaN(value)) return value;
  if (typeof value === "string") {
    const n = Number(String(value).replace(",", "."));
    return Number.isNaN(n) ? 0 : n;
  }
  return 0;
}

export function aggregateSumByCategory(
  rows: Record<string, unknown>[],
  categoryKey: string,
  valueKey: string,
  limit = 24,
): { label: string; value: number }[] {
  const map = new Map<string, number>();

  for (const row of rows) {
    const rawLabel = row[categoryKey];
    const label =
      rawLabel === null || rawLabel === undefined
        ? "—"
        : String(rawLabel).slice(0, 40);
    const v = toNumber(row[valueKey]);
    map.set(label, (map.get(label) ?? 0) + v);
  }

  const sorted = [...map.entries()].sort((a, b) => b[1] - a[1]);
  return sorted.slice(0, limit).map(([label, value]) => ({ label, value }));
}
