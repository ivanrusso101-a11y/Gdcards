import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { getInventory } from "@/lib/inventory";
import CollectionBrowser from "@/components/CollectionBrowser";

export const dynamic = "force-dynamic";

export default async function CollectionPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const inv = await getInventory(user.id);
  const owned = Object.fromEntries(inv);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="gd-title text-4xl sm:text-5xl">Mi colección</h1>
          <p className="mt-1 text-[var(--muted)]">Toca una carta para verla en grande.</p>
        </div>
        <Link href="/sobres" className="btn btn-green">
          📦 Abrir sobres
        </Link>
      </div>
      <CollectionBrowser owned={owned} />
    </div>
  );
}
