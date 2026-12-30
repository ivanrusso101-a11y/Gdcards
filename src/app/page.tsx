import Link from "next/link";
import { eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { userCards, users } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import CardView from "@/components/CardView";
import { CARDS_BY_RARITY, RARITIES, RARITY_ORDER, TOTAL_CARDS, getCard } from "@/lib/cards";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const user = await getCurrentUser();

  const [global] = await db
    .select({
      players: sql<number>`count(*)::int`,
      packs: sql<number>`coalesce(sum(${users.packsOpened}), 0)::int`,
    })
    .from(users);

  let unique = 0;
  if (user) {
    const [row] = await db
      .select({ n: sql<number>`count(*)::int` })
      .from(userCards)
      .where(eq(userCards.userId, user.id));
    unique = row?.n ?? 0;
  }

  const showcase = [
    getCard(CARDS_BY_RARITY.epic[2].id)!,
    getCard(CARDS_BY_RARITY.mythic[1].id)!,
    getCard(CARDS_BY_RARITY.legendary[0].id)!,
  ];
  const totalPct = RARITY_ORDER.map((r) => ({
    r,
    n: CARDS_BY_RARITY[r].length,
  }));

  return (
    <div className="space-y-16">
      {/* HERO */}
      <section className="grid items-center gap-10 pt-4 lg:grid-cols-2">
        <div className="fade-up space-y-6 text-center lg:text-left">
          <span className="chip text-[var(--neon-green)]">
            ● {TOTAL_CARDS} cartas · sobres ilimitados · gratis
          </span>
          <h1 className="gd-title text-5xl leading-[1.05] sm:text-7xl">
            Colecciona,
            <br />
            <span className="text-[var(--neon-cyan)]">cambia</span> y{" "}
            <span className="text-[var(--neon-yellow)]">apuesta</span>
          </h1>
          <p className="mx-auto max-w-xl text-lg text-[#c3cbf5] lg:mx-0">
            Abre todos los sobres que quieras, cada uno con 5 cartas del universo de Geometry Dash.
            Intercámbialas con otros jugadores o juégatelas a piedra, papel o tijera. El ganador se
            lo lleva todo.
          </p>
          <div className="flex flex-wrap justify-center gap-3 lg:justify-start">
            {user ? (
              <>
                <Link href="/sobres" className="btn btn-green text-lg">
                  📦 Abrir sobres
                </Link>
                <Link href="/duelos" className="btn btn-yellow text-lg">
                  ✊ Ir a duelos
                </Link>
              </>
            ) : (
              <>
                <Link href="/registro" className="btn btn-green text-lg">
                  ▶ Empezar gratis
                </Link>
                <Link href="/login" className="btn btn-ghost text-lg">
                  Ya tengo cuenta
                </Link>
              </>
            )}
          </div>
          <div className="flex flex-wrap justify-center gap-6 text-sm text-[var(--muted)] lg:justify-start">
            <span>
              <b className="text-white">{global?.players ?? 0}</b> jugadores
            </span>
            <span>
              <b className="text-white">{global?.packs ?? 0}</b> sobres abiertos
            </span>
          </div>
        </div>

        <div className="relative mx-auto h-[420px] w-full max-w-md sm:h-[480px]">
          <div className="absolute left-0 top-10 w-[46%] -rotate-12 transition hover:-translate-y-2">
            <CardView card={showcase[0]} />
          </div>
          <div className="absolute right-0 top-14 w-[46%] rotate-12 transition hover:-translate-y-2">
            <CardView card={showcase[2]} />
          </div>
          <div className="pack-float absolute left-1/2 top-0 z-10 w-[56%] -translate-x-1/2">
            <CardView card={showcase[1]} />
          </div>
        </div>
      </section>

      {/* DASHBOARD */}
      {user && (
        <section className="panel grid gap-4 p-5 sm:grid-cols-4">
          <Stat label="Jugador" value={user.username} />
          <Stat label="Colección" value={`${unique} / ${TOTAL_CARDS}`} />
          <Stat label="Sobres abiertos" value={String(user.packsOpened)} />
          <Stat label="Duelos (G / P)" value={`${user.wins} / ${user.losses}`} />
        </section>
      )}

      {/* FEATURES */}
      <section className="grid gap-5 md:grid-cols-3">
        <Feature
          emoji="📦"
          title="Sobres sin límite"
          text="Cada sobre trae 5 cartas y siempre incluye una Rara o mejor. Abre 1, 5 o hasta 20 de golpe."
          href="/sobres"
          cta="Abrir ahora"
        />
        <Feature
          emoji="🔁"
          title="Intercambios"
          text="Mira la colección de otros jugadores y propón un cambio. Tus repetidas ahora valen oro."
          href="/jugadores"
          cta="Ver jugadores"
        />
        <Feature
          emoji="✊"
          title="Piedra, papel o tijera"
          text="Apuesta una carta, tu rival pone otra de la misma rareza y el mejor de 3 se lleva las dos. ¿Te atreves?"
          href="/duelos"
          cta="Ir a duelos"
        />
      </section>

      {/* RAREZAS */}
      <section className="space-y-5">
        <h2 className="gd-title text-center text-3xl sm:text-4xl">Cinco rarezas, 200 cartas</h2>
        <div className="grid gap-3 sm:grid-cols-5">
          {totalPct.map(({ r, n }) => (
            <div
              key={r}
              className="panel p-4 text-center"
              style={{ borderColor: RARITIES[r].color }}
            >
              <div className="text-2xl" style={{ color: RARITIES[r].color }}>
                {"★".repeat(RARITIES[r].stars)}
              </div>
              <div className="mt-1 text-lg font-black" style={{ color: RARITIES[r].color }}>
                {RARITIES[r].label}
              </div>
              <div className="text-sm text-[var(--muted)]">{n} cartas</div>
              <div className="mt-1 text-xs text-[var(--muted)]">
                {RARITIES[r].weight}% de probabilidad
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="text-center">
      <div className="text-xs font-bold uppercase tracking-wider text-[var(--muted)]">{label}</div>
      <div className="mt-1 truncate text-2xl font-black text-[var(--neon-yellow)]">{value}</div>
    </div>
  );
}

function Feature({
  emoji,
  title,
  text,
  href,
  cta,
}: {
  emoji: string;
  title: string;
  text: string;
  href: string;
  cta: string;
}) {
  return (
    <div className="panel flex flex-col gap-3 p-6">
      <div className="text-4xl">{emoji}</div>
      <h3 className="text-xl font-black text-white">{title}</h3>
      <p className="flex-1 text-[#b9c2f0]">{text}</p>
      <Link href={href} className="btn btn-cyan btn-sm self-start">
        {cta} →
      </Link>
    </div>
  );
}
