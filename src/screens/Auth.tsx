import { useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate, Navigate } from "react-router-dom";
import { authenticate } from "../api/auth";
import { message } from "../api/client";
import { useSession } from "../store/session";
import a from "../App.module.css";
import s from "./Auth.module.css";
export default function Auth({ register = false }: { register?: boolean }) {
  const [busy, set] = useState(false),
    [err, error] = useState("");
  const { state } = useLocation(),
    nav = useNavigate();
  const session = useSession();
  const from =
    typeof state?.from === "string" &&
    /^\/(games|favorites|profile)([/?]|$)/.test(state.from)
      ? state.from
      : "/profile";
  if (session.user) return <Navigate replace to={from} />;
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    set(true);
    error("");
    const form = new FormData(e.currentTarget);
    const name = String(form.get("name") || "").trim();
    try {
      if (register && name.length < 2) throw Error("Введите имя от 2 символов");
      const { token } = await authenticate(
        {
          name: register ? name : undefined,
          email: String(form.get("email")).trim(),
          password: String(form.get("password")),
        },
        register,
      );
      sessionStorage.setItem("gh.jwt", token);
      await session.restore();
      if (useSession.getState().user) {
        session.tell(register ? "Аккаунт создан" : "Вы вошли в аккаунт");
        nav(from, { replace: true });
      }
    } catch (e) {
      error(message(e));
    } finally {
      set(false);
    }
  }
  return (
    <section className={s.wrap}>
      <form onSubmit={submit}>
        <h2>{register ? "Регистрация" : "Вход в GameHub"}</h2>
        {register && (
          <label>
            Имя
            <input
              autoComplete="name"
              name="name"
              required
              minLength={2}
              maxLength={32}
              placeholder="Ваше имя"
            />
          </label>
        )}
        <label>
          Электронная почта
          <input
            name="email"
            type="email"
            required
            autoComplete="email"
            placeholder="name@example.com"
          />
        </label>
        <label>
          Пароль
          <input
            type="password"
            name="password"
            required
            minLength={8}
            maxLength={128}
            autoComplete={register ? "new-password" : "current-password"}
            placeholder="Не менее 8 символов"
          />
        </label>
        {err && <div role="alert">{err}</div>}
        <button className={a.primary} disabled={busy}>
          {busy ? "Подождите…" : register ? "Зарегистрироваться" : "Войти"}
        </button>
        <p>
          {register ? "Уже есть аккаунт?" : "Нет аккаунта?"}{" "}
          <Link state={state} to={register ? "/login" : "/register"}>
            {register ? "Войти" : "Создать аккаунт"}
          </Link>
        </p>
      </form>
    </section>
  );
}
