import type { Rarity } from "@/lib/cards";

export type Move = "rock" | "paper" | "scissors";
export const MOVES: Move[] = ["rock", "paper", "scissors"];

export const MOVE_INFO: Record<Move, { label: string; emoji: string }> = {
  rock: { label: "Piedra", emoji: "🪨" },
  paper: { label: "Papel", emoji: "📄" },
  scissors: { label: "Tijera", emoji: "✂️" },
};

export function isMove(v: unknown): v is Move {
  return v === "rock" || v === "paper" || v === "scissors";
}

export type RoundResult = "creator" | "opponent" | "draw";

export function roundResult(c: Move, o: Move): RoundResult {
  if (c === o) return "draw";
  if (
    (c === "rock" && o === "scissors") ||
    (c === "paper" && o === "rock") ||
    (c === "scissors" && o === "paper")
  ) {
    return "creator";
  }
  return "opponent";
}

export function winsNeeded(bestOf: number): number {
  return Math.ceil(bestOf / 2);
}

export const CLAIM_AFTER_MS = 90_000;
export const ABORT_AFTER_MS = 10 * 60_000;

export type DuelStatus = "open" | "playing" | "finished" | "cancelled" | "declined";

export type DuelSummary = {
  id: number;
  status: DuelStatus;
  rarity: Rarity | null;
  isBot: boolean;
  bestOf: number;
  creator: string;
  opponent: string | null;
  target: string | null;
  creatorCardId: number | null;
  opponentCardId: number | null;
  creatorScore: number;
  opponentScore: number;
  winner: "creator" | "opponent" | null;
  forfeit: boolean;
  updatedAt: string;
  role: "creator" | "opponent" | "other";
};

export type DuelRoundView = {
  n: number;
  creatorMove: Move;
  opponentMove: Move;
  result: RoundResult;
};

export type DuelState = {
  id: number;
  status: DuelStatus;
  rarity: Rarity | null;
  isBot: boolean;
  bestOf: number;
  creator: { id: number; username: string };
  opponent: { id: number; username: string } | null;
  target: string | null;
  creatorCardId: number | null;
  opponentCardId: number | null;
  creatorScore: number;
  opponentScore: number;
  winner: "creator" | "opponent" | null;
  forfeit: boolean;
  you: "creator" | "opponent" | "spectator";
  rounds: DuelRoundView[];
  currentRound: { number: number; myMove: Move | null; opponentReady: boolean } | null;
  canClaim: boolean;
  canAbort: boolean;
  msSinceUpdate: number;
};
