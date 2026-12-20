import { useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Heart, LogOut, UserRound } from "lucide-react";
import { useSession } from "../store/session";
import { useFavoritesStore } from "../store/favorites";
import { useData } from "../hooks/useData";
import { games } from "../api/games";
import { message } from "../api/client";
import Cards from "../components/Cards";
import { Loading, Failure } from "../components/States";
import a from "../App.module.css";
import s from "./Account.module.css";
function Saved() {
  const list = useData(games);
  const ids = useFavoritesStore((f) => f.ids);
  return list.status === "loading" ? (
    <Loading />
  ) : list.status === "error" ? (
    <Failure message={list.error} retry={list.retry} />
  ) : (
    <Cards items={list.data.filter((g) => ids.includes(g.id))} />
  );
}
export default function Account({ profile = false }: { profile?: boolean }) {
  const { user, tell, logout } = useSession();
  const nav = useNavigate();
  const fav = useFavoritesStore();
  const modal = useRef<HTMLDialogElement>(null);
  if (profile)
    return (
      <section className={s.profile}>
        <h2>
          <UserRound />
          Личный кабинет
        </h2>
        <h3>{user?.name}</h3>
        <p>{user?.email}</p>
        <div className={a.actions}>
          <Link className={a.primary} to="/favorites">
            <Heart />
            Избранное · {fav.ids.length}
          </Link>
          <button
            className={a.secondary}
            onClick={() => {
              logout();
              nav("/", { replace: true });
              tell("Вы вышли из аккаунта");
            }}
          >
            <LogOut />
            Выйти
          </button>
        </div>
      </section>
    );
  return (
    <section>
      <div className={a.heading}>
        <h2>
          <Heart />
          Избранное
        </h2>
        {!!fav.ids.length && (
          <button onClick={() => modal.current?.showModal()}>Очистить</button>
        )}
      </div>
      {fav.ids.length ? (
        <Saved />
      ) : (
        <div className={a.center}>
          <p>Здесь появятся ваши любимые игры</p>
          <Link className={a.primary} to="/games">
            Открыть каталог
          </Link>
        </div>
      )}
      <dialog className={a.dialog} ref={modal}>
        <h3>Очистить избранное?</h3>
        <div className={a.actions}>
          <button
            className={a.secondary}
            onClick={() => modal.current?.close()}
          >
            Отмена
          </button>
          <button
            className={a.primary}
            disabled={fav.busy}
            onClick={async () => {
              try {
                await fav.clear();
                tell("Избранное очищено");
              } catch (e) {
                tell(message(e));
              } finally {
                modal.current?.close();
              }
            }}
          >
            Очистить
          </button>
        </div>
      </dialog>
    </section>
  );
}
