export type CatalogDataset = {
  id: string;
  title: string;
  description: string;
  /** URL absoluta (https) o ruta relativa al mismo origen (/samples/...). */
  sourceUrl: string;
};

export type StoredDataset = {
  id: string;
  title: string;
  csvText: string;
  savedAt: number;
  source: "upload" | "catalog";
};

export type ChartPoint = {
  label: string;
  value: number;
};
