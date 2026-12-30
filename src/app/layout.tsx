import type { Metadata } from "next";
import type { ReactNode } from "react";
import Navbar from "@/components/Navbar";
import "./globals.css";

export const metadata: Metadata = {
  title: "GD Cards · Abre sobres, cambia y apuesta cartas de Geometry Dash",
  description:
    "Colecciona las 200 cartas de Geometry Dash: abre sobres sin límite, intercámbialas con otros jugadores y apuéstalas en duelos de piedra, papel o tijera.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es">
      <body className="antialiased">
        <Navbar />
        <main className="mx-auto w-full max-w-7xl px-4 py-8">{children}</main>
        <footer className="mx-auto max-w-7xl px-4 pb-10 pt-4 text-center text-xs text-[var(--muted)]">
          Proyecto de fans · No afiliado a RobTop Games. Geometry Dash es marca de sus respectivos dueños.
        </footer>
      </body>
    </html>
  );
}
