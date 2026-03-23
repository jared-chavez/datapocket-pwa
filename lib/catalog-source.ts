import { getCatalog } from "@/lib/catalog";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/is-configured";
import type { CatalogDataset } from "@/lib/types";

export type CatalogItemRow = {
  slug: string;
  title: string;
  description: string | null;
  source_url: string;
  published: boolean;
  sort_order: number;
};

type CatalogRow = {
  slug: string;
  title: string;
  description: string | null;
  source_url: string;
  published: boolean;
};

/** Catálogo para la página pública: Supabase si hay datos; si no, JSON local. */
export async function getCatalogForPage(): Promise<{
  items: CatalogDataset[];
  source: "supabase" | "local";
}> {
  if (!isSupabaseConfigured()) {
    return { items: getCatalog(), source: "local" };
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("catalog_items")
      .select("slug, title, description, source_url, published")
      .eq("published", true)
      .order("sort_order", { ascending: true });

    if (error || !data?.length) {
      return { items: getCatalog(), source: "local" };
    }

    const items: CatalogDataset[] = (data as CatalogRow[]).map((row) => ({
      id: row.slug,
      title: row.title,
      description: row.description ?? "",
      sourceUrl: row.source_url,
    }));

    return { items, source: "supabase" };
  } catch {
    return { items: getCatalog(), source: "local" };
  }
}

/** Lista completa para admin (incluye no publicados). */
export async function getCatalogItemsAdmin(): Promise<CatalogItemRow[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("catalog_items")
    .select("slug, title, description, source_url, published, sort_order")
    .order("sort_order", { ascending: true });

  if (error) throw new Error(error.message);
  return (data ?? []) as CatalogItemRow[];
}
