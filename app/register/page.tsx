import { RegisterForm } from "@/components/auth/RegisterForm";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Registro",
  description: "Crea una cuenta en DataPocket.",
};

export default function RegisterPage() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-6 px-4 py-12">
      <div className="surface-card p-6">
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
          Crear cuenta
        </h1>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
          Las cuentas nuevas tienen rol <span className="font-medium">user</span>.
          Un administrador puede promover a <span className="font-medium">admin</span>{" "}
          en Supabase (SQL o Table Editor).
        </p>
      </div>
      <div className="surface-card p-6">
        <RegisterForm />
      </div>
      <p className="text-center text-sm text-zinc-500">
        <Link href="/" className="underline">
          Volver al inicio
        </Link>
      </p>
    </main>
  );
}
