import s from "../App.module.css";
export function Loading() {
  return (
    <div className={s.grid} aria-label="Загрузка" role="status">
      {[1, 2, 3, 4, 5].map((i) => (
        <div className={s.skeleton} key={i} />
      ))}
    </div>
  );
}
export function Failure({
  message,
  retry,
}: {
  message: string;
  retry: () => void;
}) {
  return (
    <div className={s.center} role="alert">
      <p>{message}</p>
      <button className={s.secondary} onClick={retry}>
        Повторить запрос
      </button>
    </div>
  );
}
