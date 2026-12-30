import Link from "next/link";
import { redirect } from "next/navigation";
import { desc, eq, inArray, or } from "drizzle-orm";
import { db } from "@/db";
import { trades, users } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import CardRow from "@/components/CardRow";
import TradeActions from "@/components/TradeActions";

export const dynamic = "force-dynamic";

const STATUS: Record<string, { label: string; cls: string }> = {
  pending: { label: "Pendiente", cls: "text-[var(--neon-yellow)]" },
  accepted: { label: "Aceptado", cls: "text-[var(--neon-green)]" },
  rejected: { label: "Rechazado", cls: "text-red-300" },
  cancelled: { label: "Cancelado", cls: "text-[var(--muted)]" },
  failed: { label: "Anulado", cls: "text-orange-300" },
};

function fmt(d: Date) {
  return d.toLocaleString("es-ES", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "UTC",
  });
}

export default async function TradesPage() {
  const me = await getCurrentUser();
  if (!me) redirect("/login");

  const rows = await db
    .select()
    .from(trades)
    .where(or(eq(trades.fromUserId, me.id), eq(trades.toUserId, me.id)))
    .orderBy(desc(trades.createdAt))
    .limit(80);

  const ids = Array.from(new Set(rows.flatMap((t) => [t.fromUserId, t.toUserId])));
  const nameRows = ids.length
    ? await db.select({ id: users.id, username: users.username }).from(users).where(inArray(users.id, ids))
    : [];
  const names = new Map(nameRows.map((n) => [n.id, n.username]));

  const incoming = rows.filter((t) => t.status === "pending" && t.toUserId === me.id);
  const outgoing = rows.filter((t) => t.status === "pending" && t.fromUserId === me.id);
  const history = rows.filter((t) => t.status !== "pending");

  return (
    <div className="space-y-10">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="gd-title text-4xl sm:text-5xl">Intercambios</h1>
          <p className="mt-1 text-[var(--muted)]">
            Para proponer uno nuevo, entra en el perfil de un jugador.
          </p>
        </div>
        <Link href="/jugadores" className="btn btn-cyan">
          🏆 Buscar jugadores
        </Link>
      </div>

      <Section title={`Recibidas (${incoming.length})`} empty="No tienes propuestas pendientes.">
        {incoming.map((t) => (
          <TradePanel key={t.id} t={t} me={me.id} names={names}>
            <TradeActions tradeId={t.id} kind="incoming" />
          </TradePanel>
        ))}
      </Section>

      <Section title={`Enviadas (${outgoing.length})`} empty="No has enviado propuestas pendientes.">
        {outgoing.map((t) => (
          <TradePanel key={t.id} t={t} me={me.id} names={names}>
            <TradeActions tradeId={t.id} kind="outgoing" />
          </TradePanel>
        ))}
      </Section>

      <Section title="Historial" empty="Todavía no hay intercambios en tu historial.">
        {history.map((t) => (
          <TradePanel key={t.id} t={t} me={me.id} names={names} />
        ))}
      </Section>
    </div>
  );
}

function Section({
  title,
  empty,
  children,
}: {
  title: string;
  empty: string;
  children: React.ReactNode;
}) {
  const items = Array.isArray(children) ? children : [children];
  const has = items.some(Boolean) && (!Array.isArray(children) || children.length > 0);
  return (
    <section className="space-y-4">
      <h2 className="text-2xl font-black text-white">{title}</h2>
      {has ? (
        <div className="space-y-4">{children}</div>
      ) : (
        <div className="panel p-6 text-center text-[var(--muted)]">{empty}</div>
      )}
    </section>
  );
}

function TradePanel({
  t,
  me,
  names,
  children,
}: {
  t: typeof trades.$inferSelect;
  me: number;
  names: Map<number, string>;
  children?: React.ReactNode;
}) {
  const mineIsSender = t.fromUserId === me;
  const other = names.get(mineIsSender ? t.toUserId : t.fromUserId) ?? "?";
  const st = STATUS[t.status] ?? STATUS.pending;
  return (
    <div className="panel space-y-4 p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="font-black text-white">
          {mineIsSender ? (
            <>
              Propuesta a{" "}
              <Link className="text-[var(--neon-cyan)] hover:underline" href={`/jugadores/${encodeURIComponent(other)}`}>
                {other}
              </Link>
            </>
          ) : (
            <>
              <Link className="text-[var(--neon-cyan)] hover:underline" href={`/jugadores/${encodeURIComponent(other)}`}>
                {other}
              </Link>{" "}
              te propone un cambio
            </>
          )}
        </div>
        <div className="flex items-center gap-2 text-sm">
          <span className="text-[var(--muted)]">{fmt(t.createdAt)}</span>
          <span className={`chip ${st.cls}`}>{st.label}</span>
        </div>
      </div>
      {t.message && <p className="text-sm italic text-[#b9c2f0]">“{t.message}”</p>}
      <div className="grid items-start gap-4 md:grid-cols-[1fr_auto_1fr]">
        <div className="space-y-2">
          <div className="text-xs font-black uppercase tracking-wider text-[var(--muted)]">
            {mineIsSender ? "Das" : `${other} da`}
          </div>
          <CardRow items={t.offered} />
        </div>
        <div className="hidden self-center text-3xl md:block">🔁</div>
        <div className="space-y-2">
          <div className="text-xs font-black uppercase tracking-wider text-[var(--muted)]">
            {mineIsSender ? `Recibes de ${other}` : "Das tú"}
          </div>
          <CardRow items={t.requested} />
        </div>
      </div>
      {children}
    </div>
  );
}
