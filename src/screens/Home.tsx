import { Link } from "react-router-dom";
import { Flame, Clock3, ArrowRight, BookOpen, Shapes } from "lucide-react";
import { games } from "../api/games";
import { useData } from "../hooks/useData";
import { Loading, Failure } from "../components/States";
import Hero from "../components/Hero";
import Cards from "../components/Cards";
import a from "../App.module.css";
import s from "./Home.module.css";
export default function Home() {
  const res = useData(games);
  if (res.status === "loading") return <Loading />;
  if (res.status === "error")
    return <Failure message={res.error} retry={res.retry} />;
  const list = res.data;
  if (!list.length) return <p>Каталог пока пуст</p>;
  return (
    <>
      <Hero slides={list.slice(0, 5)} />
      <section>
        <div className={a.heading}>
          <h2>
            <Flame />
            Популярные игры
          </h2>
          <Link to="/games">
            Все игры <ArrowRight />
          </Link>
        </div>
        <Cards items={list.slice(1, 6)} />
      </section>
      <section>
        <div className={a.heading}>
          <h2>
            <Clock3 />
            Недавно добавленные
          </h2>
          <Link to="/games?sort=recent">
            Все игры <ArrowRight />
          </Link>
        </div>
        <Cards items={list.slice(-5).reverse()} />
      </section>
      <section>
        <h2>
          <BookOpen />
          Обзоры игр
        </h2>
        <div className={s.reviews}>
          {list
            .filter((g) => g.review)
            .map((g) => (
              <Link key={g.id} to={"/games/" + g.id + "#review"}>
                <img loading="lazy" src={`/g/${g.id}0.webp`} alt="" />
                <h3>{g.name}</h3>
                <p>{g.review}</p>
              </Link>
            ))}
        </div>
      </section>
      <section>
        <h2>
          <Shapes />
          Жанры
        </h2>
        <div className={s.genres}>
          {[...new Set(list.flatMap((g) => g.genres))].map((t) => (
            <Link
              key={t}
              className={a.secondary}
              to={"/games?genre=" + encodeURIComponent(t)}
            >
              {t}
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
