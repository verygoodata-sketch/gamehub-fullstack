import { db } from "@/db";
import { users, games, favorites } from "@/db/schema";
import { and, eq, asc } from "drizzle-orm";
import seed from "../../backend/games.json";
let seeded = false;
export async function POST(req: Request) {
  if (
    !process.env.BRIDGE_SECRET ||
    req.headers.get("x-bridge") !== process.env.BRIDGE_SECRET
  )
    return new Response(null, { status: 403 });
  const { op, id, email, name, hash, game } = await req.json();
  if (!seeded) {
    await db
      .insert(games)
      .values(seed.map((data, position) => ({ id: data.id, position, data })))
      .onConflictDoNothing();
    seeded = true;
  }
  const own = eq(favorites.userId, id);
  const json = Response.json;
  switch (op) {
    case "register":
      return json(
        (
          await db
            .insert(users)
            .values({ email, name, hash })
            .onConflictDoNothing()
            .returning()
        )[0] ?? null,
      );
    case "user":
      return json(
        (
          await db
            .select()
            .from(users)
            .where(email ? eq(users.email, email) : eq(users.id, id))
        )[0] ?? null,
      );
    case "list":
      return json(
        (await db.select().from(games).orderBy(asc(games.position))).map(
          (row) => row.data,
        ),
      );
    case "game":
      return json(
        (await db.select().from(games).where(eq(games.id, game)))[0]?.data ??
          null,
      );
    case "add":
      await db
        .insert(favorites)
        .values({ userId: id, gameId: game })
        .onConflictDoNothing();
      break;
    case "remove":
      await db.delete(favorites).where(and(own, eq(favorites.gameId, game)));
      break;
    case "clear":
      await db.delete(favorites).where(own);
      break;
    case "favorites":
      break;
    default:
      return new Response(null, { status: 400 });
  }
  return json(
    (await db.select().from(favorites).where(own)).map((f) => f.gameId),
  );
}
