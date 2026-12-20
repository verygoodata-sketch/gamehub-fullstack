import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Star,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  Sparkles,
} from "lucide-react";
import type { Game } from "../types";
import s from "./Hero.module.css";
import a from "../App.module.css";
export default function Hero({ slides }: { slides: Game[] }) {
  const [i, set] = useState(0);
  const g = slides[i];
  const [start, touch] = useState(0);
  function move(step: number) {
    set((i + slides.length + step) % slides.length);
  }
  return (
    <section
      className={s.hero}
      onTouchStart={(e) => touch(e.touches[0].clientX)}
      onTouchEnd={(e) => {
        const d = start - e.changedTouches[0].clientX;
        if (Math.abs(d) > 65) move(Math.sign(d));
      }}
    >
      <img
        key={g.id}
        fetchPriority="high"
        src={i === 0 ? "/banner.webp" : `/g/${g.id}h.webp`}
        alt=""
      />
      <div className={s.copy}>
        <div className={s.tag}>
          <Sparkles size={16} fill="currentColor" />В центре внимания
        </div>
        <h1>{g.name}</h1>
        <div className={s.meta}>
          <strong>
            <Star fill="currentColor" size={18} />
            {g.rating.toFixed(1)}
          </strong>
          {[...g.genres.slice(0, 2), g.date.match(/\d{4}/)?.[0]].map((t) => (
            <span key={t}>{t}</span>
          ))}
        </div>
        <p>{g.about}</p>
        <div className={a.actions}>
          <Link className={a.primary} to={"/games/" + g.id}>
            Подробнее <ArrowRight />
          </Link>
          <Link className={a.secondary} to="/games">
            <LayoutGrid />
            Каталог игр
          </Link>
        </div>
      </div>
      <div className={s.dots}>
        {slides.map((v, n) => (
          <button
            key={v.id}
            aria-label={v.name}
            aria-current={n === i}
            onClick={() => set(n)}
          />
        ))}
      </div>
      <div className={s.arrows}>
        <button aria-label="Назад" onClick={() => move(-1)}>
          <ChevronLeft />
        </button>
        <button aria-label="Вперёд" onClick={() => move(1)}>
          <ChevronRight />
        </button>
      </div>
    </section>
  );
}
