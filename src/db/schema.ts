import {
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";

export const users = pgTable(
  "users",
  {
    id: serial("id").primaryKey(),
    username: text("username").notNull(),
    passwordHash: text("password_hash").notNull(),
    salt: text("salt").notNull(),
    packsOpened: integer("packs_opened").notNull().default(0),
    wins: integer("wins").notNull().default(0),
    losses: integer("losses").notNull().default(0),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [uniqueIndex("users_username_idx").on(t.username)],
);

export const sessions = pgTable(
  "sessions",
  {
    token: text("token").primaryKey(),
    userId: integer("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    expiresAt: timestamp("expires_at").notNull(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [index("sessions_user_idx").on(t.userId)],
);

export const userCards = pgTable(
  "user_cards",
  {
    id: serial("id").primaryKey(),
    userId: integer("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    cardId: integer("card_id").notNull(),
    quantity: integer("quantity").notNull().default(1),
  },
  (t) => [uniqueIndex("user_cards_unique_idx").on(t.userId, t.cardId)],
);

export type TradeItem = { cardId: number; qty: number };

export const trades = pgTable(
  "trades",
  {
    id: serial("id").primaryKey(),
    fromUserId: integer("from_user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    toUserId: integer("to_user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    // pending | accepted | rejected | cancelled | failed
    status: text("status").notNull().default("pending"),
    offered: jsonb("offered").$type<TradeItem[]>().notNull(),
    requested: jsonb("requested").$type<TradeItem[]>().notNull(),
    message: text("message"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    resolvedAt: timestamp("resolved_at"),
  },
  (t) => [index("trades_from_idx").on(t.fromUserId), index("trades_to_idx").on(t.toUserId)],
);

export const matches = pgTable(
  "matches",
  {
    id: serial("id").primaryKey(),
    creatorId: integer("creator_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    opponentId: integer("opponent_id").references(() => users.id, { onDelete: "cascade" }),
    // Si se define, solo ese jugador puede aceptar el reto
    targetUserId: integer("target_user_id").references(() => users.id, { onDelete: "cascade" }),
    creatorCardId: integer("creator_card_id"),
    opponentCardId: integer("opponent_card_id"),
    rarity: text("rarity"),
    isBot: boolean("is_bot").notNull().default(false),
    // open | playing | finished | cancelled | declined
    status: text("status").notNull().default("open"),
    bestOf: integer("best_of").notNull().default(3),
    creatorScore: integer("creator_score").notNull().default(0),
    opponentScore: integer("opponent_score").notNull().default(0),
    winnerId: integer("winner_id"),
    botWon: boolean("bot_won").notNull().default(false),
    forfeit: boolean("forfeit").notNull().default(false),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
    roundStartedAt: timestamp("round_started_at").notNull().defaultNow(),
  },
  (t) => [
    index("matches_creator_idx").on(t.creatorId),
    index("matches_opponent_idx").on(t.opponentId),
    index("matches_status_idx").on(t.status),
  ],
);

export const matchRounds = pgTable(
  "match_rounds",
  {
    id: serial("id").primaryKey(),
    matchId: integer("match_id")
      .notNull()
      .references(() => matches.id, { onDelete: "cascade" }),
    roundNumber: integer("round_number").notNull(),
    creatorMove: text("creator_move"),
    opponentMove: text("opponent_move"),
    // creator | opponent | draw
    result: text("result"),
  },
  (t) => [index("match_rounds_match_idx").on(t.matchId)],
);
