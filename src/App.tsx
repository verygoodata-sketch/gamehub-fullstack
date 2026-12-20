import "@fontsource-variable/manrope";
import {
  BrowserRouter,
  Routes,
  Route,
  Outlet,
  Navigate,
  Link,
  useLocation,
} from "react-router-dom";
import { useEffect } from "react";
import Header from "./components/Header";
import Home from "./screens/Home";
import Catalog from "./screens/Catalog";
import Detail from "./screens/Detail";
import Auth from "./screens/Auth";
import Account from "./screens/Account";
import { useSession } from "./store/session";
import { Loading, Failure } from "./components/States";
import s from "./App.module.css";
function PrivateRoute() {
  const { user } = useSession();
  const loc = useLocation();
  return user ? (
    <Outlet />
  ) : (
    <Navigate replace to="/login" state={{ from: loc.pathname + loc.search }} />
  );
}
function Portal() {
  const { ready, error, restore, notice } = useSession();
  const loc = useLocation();
  useEffect(() => {
    void restore();
  }, [restore]);
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [loc.pathname]);
  return (
    <div className={s.app}>
      <Header />
      <main key={loc.pathname}>
        {error ? (
          <Failure message={error} retry={restore} />
        ) : !ready ? (
          <Loading />
        ) : (
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/games" element={<Catalog />} />
            <Route path="/games/:id" element={<Detail />} />
            <Route path="/login" element={<Auth key="login" />} />
            <Route
              path="/register"
              element={<Auth key="register" register />}
            />
            <Route element={<PrivateRoute />}>
              <Route path="/favorites" element={<Account />} />
              <Route path="/profile" element={<Account profile />} />
            </Route>
            <Route
              path="*"
              element={
                <section className={s.center}>
                  <h1>404</h1>
                  <p>Страница не найдена</p>
                  <Link className={s.primary} to="/">
                    На главную
                  </Link>
                </section>
              }
            />
          </Routes>
        )}
      </main>
      {notice && (
        <div className={s.notice} role="status">
          {notice}
        </div>
      )}
    </div>
  );
}
export default function App() {
  return (
    <BrowserRouter>
      <Portal />
    </BrowserRouter>
  );
}
