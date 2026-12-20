import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { LayoutGrid, Search } from "lucide-react";
import { games } from "../api/games";
import { useData } from "../hooks/useData";
import Cards from "../components/Cards";
import { Loading, Failure } from "../components/States";
import s from "./Catalog.module.css";
import a from "../App.module.css";
export default function Catalog() {
  const [params, set] = useSearchParams();
  const q = params.get("q") || "",
    genre = params.get("genre") || "",
    sort = params.get("sort") || "popular";
  const [text, edit] = useState(q);
  useEffect(() => edit(q), [q]);
  useEffect(() => {
    if (text === q) return;
    const id = setTimeout(
      () =>
        set(
          (old) => {
            if (text) old.set("q", text);
            else old.delete("q");
            return old;
          },
          { replace: true },
        ),
      250,
    );
    return () => clearTimeout(id);
  }, [text, q, set]);
  const list = useData(
    useCallback(() => games({ q, genre, sort }), [q, genre, sort]),
  );
  const all = useData(games);
  function update(key: string, value: string) {
    if (value) params.set(key, value);
    else params.delete(key);
    set(params);
  }
  return (
    <section>
      <h2>
        <LayoutGrid />
        Каталог игр
      </h2>
      <div className={s.filters}>
        <label>
          <Search size={19} />
          <input
            aria-label="Название игры"
            placeholder="Поиск по названию"
            value={text}
            onChange={(e) => edit(e.target.value)}
          />
        </label>
        <select
          aria-label="Жанр"
          value={genre}
          onChange={(e) => update("genre", e.target.value)}
        >
          <option value="">Все жанры</option>
          {all.status === "success" &&
            [...new Set(all.data.flatMap((g) => g.genres))].map((t) => (
              <option key={t}>{t}</option>
            ))}
        </select>
        <select
          aria-label="Сортировка"
          value={sort}
          onChange={(e) => update("sort", e.target.value)}
        >
          <option value="popular">По популярности</option>
          <option value="rating">По рейтингу</option>
          <option value="name">По названию</option>
          <option value="recent">Сначала новые</option>
        </select>
      </div>
      {all.status === "error" ? (
        <Failure message={all.error} retry={all.retry} />
      ) : list.status === "loading" ? (
        <Loading />
      ) : list.status === "error" ? (
        <Failure message={list.error} retry={list.retry} />
      ) : list.data.length ? (
        <Cards items={list.data} />
      ) : (
        <div className={a.center}>
          <p>Ничего не найдено</p>
          <button
            className={a.secondary}
            onClick={() => {
              edit("");
              set({});
            }}
          >
            Сбросить фильтры
          </button>
        </div>
      )}
    </section>
  );
}
