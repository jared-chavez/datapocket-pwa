import { LoginForm } from "@/components/auth/LoginForm";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Iniciar sesión",
  description: "Accede a DataPocket con tu cuenta.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const params = await searchParams;
  const error = params.error;

  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-6 px-4 py-12">
      <div className="surface-card p-6">
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
          Iniciar sesión
        </h1>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
          Usuarios con cuenta pueden usar el panel admin si tienen rol{" "}
          <span className="font-medium">admin</span>.
        </p>
        {error ? (
          <p className="mt-2 text-sm text-red-600 dark:text-red-400">
            {error === "config"
              ? "Falta configurar Supabase o redirect URL."
              : "No se pudo crear sesión. Verifica URL de callback y credenciales."}
          </p>
        ) : null}
      </div>
      <div className="surface-card p-6">
        <LoginForm />
      </div>
      <p className="text-center text-sm text-zinc-500">
        <Link href="/" className="underline">
          Volver al inicio
        </Link>
      </p>
    </main>
  );
}
