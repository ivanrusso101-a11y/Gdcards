"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

export default function AuthForm({ mode }: { mode: "login" | "register" }) {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const isRegister = mode === "register";

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/auth/${mode}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error ?? "Algo salió mal.");
        setBusy(false);
        return;
      }
      router.push(isRegister ? "/sobres" : "/coleccion");
      router.refresh();
    } catch {
      setError("No se pudo conectar con el servidor.");
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-md pt-6">
      <div className="mb-6 text-center">
        <div className="bob mx-auto mb-3 grid h-20 w-20 place-items-center rounded-xl border-4 border-black bg-gradient-to-b from-[#b4f94f] to-[#3ec914] text-4xl shadow-[0_6px_0_#000]">
          ▣
        </div>
        <h1 className="gd-title text-4xl">{isRegister ? "Crea tu cuenta" : "Bienvenido de nuevo"}</h1>
        <p className="mt-2 text-[var(--muted)]">
          {isRegister
            ? "Empieza a abrir sobres ahora mismo. Es gratis."
            : "Entra para ver tu colección y tus duelos."}
        </p>
      </div>
      <form onSubmit={submit} className="panel space-y-4 p-6">
        <label className="block">
          <span className="mb-1 block text-sm font-extrabold text-[#cfd6ff]">Nombre de jugador</span>
          <input
            className="input"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="CubeMaster99"
            autoComplete="username"
            maxLength={20}
            required
          />
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-extrabold text-[#cfd6ff]">Contraseña</span>
          <input
            className="input"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            autoComplete={isRegister ? "new-password" : "current-password"}
            required
          />
        </label>
        {error && (
          <p className="rounded-lg border-2 border-red-500/60 bg-red-500/15 px-3 py-2 text-sm font-bold text-red-200">
            {error}
          </p>
        )}
        <button className="btn btn-green w-full text-lg" disabled={busy}>
          {busy ? "Un momento..." : isRegister ? "¡Empezar a jugar!" : "Entrar"}
        </button>
        <p className="text-center text-sm text-[var(--muted)]">
          {isRegister ? (
            <>
              ¿Ya tienes cuenta?{" "}
              <Link href="/login" className="font-bold text-[var(--neon-cyan)] hover:underline">
                Entrar
              </Link>
            </>
          ) : (
            <>
              ¿Eres nuevo?{" "}
              <Link href="/registro" className="font-bold text-[var(--neon-cyan)] hover:underline">
                Crear cuenta
              </Link>
            </>
          )}
        </p>
      </form>
    </div>
  );
}
