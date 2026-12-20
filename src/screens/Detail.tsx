import { useCallback, useState, useRef, useEffect } from "react";
import { useParams, Link, useLocation } from "react-router-dom";
import { Star, X, ArrowLeft } from "lucide-react";
import { game } from "../api/games";
import { useData } from "../hooks/useData";
import { Like } from "../components/Cards";
import { Loading, Failure } from "../components/States";
import a from "../App.module.css";
import s from "./Detail.module.css";
export default function Detail() {
  const { id = "" } = useParams<{ id: string }>();
  const res = useData(useCallback(() => game(id), [id]));
  const [shot, set] = useState(0);
  const modal = useRef<HTMLDialogElement>(null);
  const { hash } = useLocation();
  useEffect(() => {
    if (hash === "#review" && res.status === "success")
      document.getElementById("review")?.scrollIntoView();
  }, [hash, res.status]);
  if (res.status === "loading") return <Loading />;
  if (res.status === "error")
    return (
      <>
        <Link to="/games">В каталог</Link>
        <Failure message={res.error} retry={res.retry} />
      </>
    );
  const g = res.data;
  return (
    <section className={s.page}>
      <Link to="/games">
        <ArrowLeft size={18} /> Каталог игр
      </Link>
      <div className={s.summary}>
        <img src={`/g/${id}c.webp`} alt={g.name} />
        <div>
          <h1>{g.name}</h1>
          <strong>
            <Star size={20} fill="currentColor" /> {g.rating.toFixed(1)} / 10
          </strong>
          <p>{g.about}</p>
          <p>
            Жанры: {g.genres.join(", ")}
            <br />
            Разработчик: {g.studio}
            <br />
            Выход в Steam: {g.date}
          </p>
          <Like full id={g.id} />
        </div>
      </div>
      <h2>Скриншоты</h2>
      <div className={s.gallery}>
        {g.shots.map((n) => (
          <button
            key={n}
            onClick={() => {
              set(n);
              modal.current?.showModal();
            }}
          >
            <img
              loading="lazy"
              src={`/g/${id}${n}.webp`}
              alt={`Скриншот ${n + 1}`}
            />
          </button>
        ))}
      </div>
      <dialog
        className={a.dialog}
        ref={modal}
        onClick={() => modal.current?.close()}
      >
        <button aria-label="Закрыть">
          <X />
        </button>
        <img src={`/g/${id}${shot}.webp`} alt={g.name} />
      </dialog>
      {g.review && (
        <div id="review">
          <h2>Обзор редакции GameHub</h2>
          <p>{g.review}</p>
        </div>
      )}
      {g.requirements && (
        <>
          <h2>Системные требования</h2>
          <p>{g.requirements}</p>
        </>
      )}
    </section>
  );
}
