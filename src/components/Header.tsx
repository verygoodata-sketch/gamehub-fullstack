import { useState, useEffect, useRef } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  Search,
  Menu,
  X,
  LogIn,
  UserRound,
  Heart,
  LayoutGrid,
  House,
} from "lucide-react";
import s from "./Header.module.css";
import a from "../App.module.css";
import { useSession } from "../store/session";
export default function Header() {
  const [open, toggle] = useState(false),
    [q, set] = useState("");
  const ref = useRef<HTMLInputElement>(null);
  const nav = useNavigate(),
    loc = useLocation(),
    user = useSession((x) => x.user);
  useEffect(() => {
    toggle(false);
    set("");
  }, [loc]);
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (e.key === "Escape") toggle(false);
      if (e.key === "/" && !(e.target instanceof HTMLInputElement)) {
        e.preventDefault();
        ref.current?.focus();
      }
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);
  return (
    <header className={s.bar}>
      <div className={s.inner}>
        <Link className={s.brand} to="/" aria-label="GameHub">
          <svg width="44" height="36" viewBox="0 0 44 36" aria-hidden="true">
            <path
              fill="#8955ff"
              d="M12 4Q5 4 3 14L1 25Q0 33 7 33Q10 33 15 26H29Q34 33 37 33Q44 33 43 25L41 14Q39 4 32 4Z"
            />
            <path
              d="M9 15h9m-4.5-4.5v9"
              stroke="white"
              strokeWidth="3.2"
              strokeLinecap="round"
            />
            <g fill="white">
              <circle cx="28" cy="17.5" r="2.1" />
              <circle cx="34" cy="12" r="2.1" />
            </g>
          </svg>
          Game<span>Hub</span>
        </Link>
        <nav className={open ? s.open : ""}>
          <NavLink to="/">
            <House />
            Главная
          </NavLink>
          <NavLink to="/games">
            <LayoutGrid />
            Каталог
          </NavLink>
          <NavLink to="/favorites">
            <Heart />
            Избранное
          </NavLink>
        </nav>
        <form
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            nav(
              "/games" + (q.trim() ? "?q=" + encodeURIComponent(q.trim()) : ""),
            );
            ref.current?.blur();
          }}
        >
          <Search size={19} />
          <input
            ref={ref}
            aria-label="Поиск игр"
            placeholder="Поиск игр..."
            value={q}
            onChange={(e) => set(e.target.value)}
          />
          {q ? (
            <button aria-label="Очистить" type="button" onClick={() => set("")}>
              <X size={16} />
            </button>
          ) : (
            <kbd>/</kbd>
          )}
        </form>
        <Link className={a.primary} to={user ? "/profile" : "/login"}>
          {user ? <UserRound /> : <LogIn />}
          <span>{user ? "Профиль" : "Войти"}</span>
        </Link>
        <button
          className={s.menu}
          onClick={() => toggle(!open)}
          aria-expanded={open}
          aria-label="Меню"
        >
          {open ? <X /> : <Menu />}
        </button>
      </div>
    </header>
  );
}
