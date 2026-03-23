import catalogData from "@/data/catalog.json";
import type { CatalogDataset } from "@/lib/types";

export function getCatalog(): CatalogDataset[] {
  return catalogData as CatalogDataset[];
}
