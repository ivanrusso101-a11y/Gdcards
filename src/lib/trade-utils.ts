import type { TradeItem } from "@/db/schema";
import { getCard } from "@/lib/cards";

export function normalizeItems(raw: unknown): TradeItem[] | null {
  if (!Array.isArray(raw)) return null;
  const map = new Map<number, number>();
  for (const item of raw) {
    const cardId = Number(item?.cardId);
    const qty = Number(item?.qty ?? 1);
    if (!Number.isInteger(cardId) || !getCard(cardId)) return null;
    if (!Number.isInteger(qty) || qty < 1 || qty > 99) return null;
    map.set(cardId, (map.get(cardId) ?? 0) + qty);
  }
  return Array.from(map, ([cardId, qty]) => ({ cardId, qty }));
}
