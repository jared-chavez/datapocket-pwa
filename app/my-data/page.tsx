import { MyDatasetsClient } from "@/components/my-data/MyDatasetsClient";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Mis datos offline · DataPocket",
  description: "Datasets guardados localmente.",
};

export default function MyDataPage() {
  return <MyDatasetsClient />;
}
