"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";

export type CatalogFormState = { error: string | null };

function slugify(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9-]/g, "");
}

export async function createCatalogItem(
  _prev: CatalogFormState,
  formData: FormData,
): Promise<CatalogFormState> {
  await requireAdmin();
  const supabase = await createClient();

  const rawSlug = String(formData.get("slug") ?? "");
  const slug = slugify(rawSlug) || `item-${Date.now()}`;
  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const sourceUrl = String(formData.get("source_url") ?? "").trim();
  const published = formData.get("published") === "on";
  const sortOrder = Number(formData.get("sort_order") ?? 0) || 0;

  if (!title || !sourceUrl) {
    return { error: "Título y URL del CSV son obligatorios." };
  }

  const { error } = await supabase.from("catalog_items").insert({
    slug,
    title,
    description: description || null,
    source_url: sourceUrl,
    published,
    sort_order: sortOrder,
  });

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/catalog");
  revalidatePath("/admin");
  return { error: null };
}

function cleanFileName(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9._-]/g, "");
}

export async function uploadCatalogCsvToStorage(
  _prev: CatalogFormState,
  formData: FormData,
): Promise<CatalogFormState> {
  await requireAdmin();
  const supabase = await createClient();

  const rawSlug = String(formData.get("slug") ?? "");
  const slug = slugify(rawSlug) || `item-${Date.now()}`;
  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const published = formData.get("published") === "on";
  const sortOrder = Number(formData.get("sort_order") ?? 0) || 0;
  const file = formData.get("csv_file");

  if (!(file instanceof File) || file.size <= 0) {
    return { error: "Selecciona un archivo CSV válido." };
  }
  if (!file.name.toLowerCase().endsWith(".csv")) {
    return { error: "El archivo debe tener extensión .csv" };
  }
  if (!title) {
    return { error: "El título es obligatorio." };
  }

  const safeName = cleanFileName(file.name);
  const filePath = `${slug}/${Date.now()}-${safeName}`;
  const fileData = await file.arrayBuffer();

  const { error: uploadError } = await supabase.storage
    .from("datasets")
    .upload(filePath, fileData, {
      contentType: "text/csv",
      upsert: false,
    });

  if (uploadError) {
    return { error: `No se pudo subir el CSV: ${uploadError.message}` };
  }

  const { data: publicData } = supabase.storage
    .from("datasets")
    .getPublicUrl(filePath);
  const sourceUrl = publicData.publicUrl;

  const { error: insertError } = await supabase.from("catalog_items").upsert(
    {
      slug,
      title,
      description: description || null,
      source_url: sourceUrl,
      published,
      sort_order: sortOrder,
    },
    { onConflict: "slug" },
  );

  if (insertError) {
    return { error: `CSV subido, pero falló catálogo: ${insertError.message}` };
  }

  revalidatePath("/catalog");
  revalidatePath("/admin");
  return { error: null };
}

export async function deleteCatalogItem(formData: FormData): Promise<void> {
  await requireAdmin();
  const slug = String(formData.get("slug") ?? "").trim();
  if (!slug) {
    return;
  }

  const supabase = await createClient();

  const { error } = await supabase.from("catalog_items").delete().eq("slug", slug);

  if (error) {
    return;
  }

  revalidatePath("/catalog");
  revalidatePath("/admin");
}

export async function toggleCatalogPublished(formData: FormData): Promise<void> {
  await requireAdmin();
  const slug = String(formData.get("slug") ?? "").trim();
  const published = formData.get("published") === "true";
  if (!slug) {
    return;
  }

  const supabase = await createClient();

  const { error } = await supabase
    .from("catalog_items")
    .update({ published })
    .eq("slug", slug);

  if (error) {
    return;
  }

  revalidatePath("/catalog");
  revalidatePath("/admin");
}
