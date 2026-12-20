import { Link, useLocation, useNavigate } from "react-router-dom";
import { Star, Heart } from "lucide-react";
import { useFavoritesStore } from "../store/favorites";
import { useSession } from "../store/session";
import { message } from "../api/client";
import type { Game } from "../types";
import a from "../App.module.css";
import s from "./Cards.module.css";
export function Like({ id, full = false }: { id: number; full?: boolean }) {
  const fav = useFavoritesStore(),
    { user, tell } = useSession();
  const nav = useNavigate(),
    loc = useLocation();
  const liked = fav.has(id);
  const label = liked ? "Убрать из избранного" : "В избранное";
  async function click() {
    if (!user)
      return nav("/login", { state: { from: loc.pathname + loc.search } });
    try {
      await (liked ? fav.remove(id) : fav.add(id));
      tell(liked ? "Игра удалена из избранного" : "Игра добавлена в избранное");
    } catch (e) {
      tell(message(e));
    }
  }
  return (
    <button
      className={full ? a.primary : s.like}
      title={label}
      aria-label={label}
      aria-pressed={liked}
      disabled={fav.busy}
      onClick={click}
    >
      <Heart size={19} fill={liked ? "currentColor" : "none"} />
      {full && label}
    </button>
  );
}
export default function Cards({ items }: { items: Game[] }) {
  return (
    <div className={a.grid}>
      {items.map((g) => (
        <article key={g.id} className={s.card}>
          <Link to={"/games/" + g.id}>
            <div className={s.poster}>
              <img loading="lazy" src={`/g/${g.id}c.webp`} alt={g.name} />
              <span>
                <Star size={14} fill="currentColor" />
                {g.rating.toFixed(1)}
              </span>
            </div>
            <h3>{g.name}</h3>
            <small>
              {g.genres[0]} · {g.date.match(/\d{4}/)?.[0]}
            </small>
          </Link>
          <Like id={g.id} />
        </article>
      ))}
    </div>
  );
}
