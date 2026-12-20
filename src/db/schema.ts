import {
  pgTable,
  serial,
  text,
  integer,
  jsonb,
  primaryKey,
} from "drizzle-orm/pg-core";
import type seed from "../../backend/games.json";
export const users = pgTable("users", {
  id: serial().primaryKey(),
  name: text().notNull(),
  email: text().unique().notNull(),
  hash: text().notNull(),
});
export const games = pgTable("games", {
  id: integer().primaryKey(),
  position: integer().notNull(),
  data: jsonb().$type<(typeof seed)[number]>().notNull(),
});
export const favorites = pgTable(
  "favorites",
  {
    userId: integer()
      .notNull()
      .references(() => users.id),
    gameId: integer()
      .notNull()
      .references(() => games.id),
  },
  (t) => [primaryKey({ columns: [t.userId, t.gameId] })],
);
