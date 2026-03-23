import { openDB, type DBSchema, type IDBPDatabase } from "idb";
import type { StoredDataset } from "@/lib/types";

interface DataPocketSchema extends DBSchema {
  datasets: {
    key: string;
    value: StoredDataset;
  };
}

const DB_NAME = "datapocket";
const DB_VERSION = 1;

let dbPromise: Promise<IDBPDatabase<DataPocketSchema>> | null = null;

function getDb(): Promise<IDBPDatabase<DataPocketSchema>> {
  if (!dbPromise) {
    dbPromise = openDB<DataPocketSchema>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains("datasets")) {
          db.createObjectStore("datasets", { keyPath: "id" });
        }
      },
    });
  }
  return dbPromise;
}

export async function saveDataset(dataset: StoredDataset): Promise<void> {
  const db = await getDb();
  await db.put("datasets", dataset);
}

export async function getDataset(id: string): Promise<StoredDataset | undefined> {
  const db = await getDb();
  return db.get("datasets", id);
}

export async function listDatasets(): Promise<StoredDataset[]> {
  const db = await getDb();
  const all = await db.getAll("datasets");
  return all.sort((a, b) => b.savedAt - a.savedAt);
}

export async function deleteDataset(id: string): Promise<void> {
  const db = await getDb();
  await db.delete("datasets", id);
}
