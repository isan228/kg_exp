import { useEffect, useState } from "react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import { ThemeToggle } from "./ThemeToggle.jsx";

const linkClass = ({ isActive }) => (isActive ? "active" : undefined);

export function Layout() {
  const [navOpen, setNavOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setNavOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 720px)");
    const close = () => {
      if (mq.matches) setNavOpen(false);
    };
    mq.addEventListener("change", close);
    return () => mq.removeEventListener("change", close);
  }, []);

  useEffect(() => {
    if (navOpen) {
      document.body.classList.add("nav-lock");
    } else {
      document.body.classList.remove("nav-lock");
    }
    return () => document.body.classList.remove("nav-lock");
  }, [navOpen]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") setNavOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="layout">
      <button
        type="button"
        className={`nav-backdrop${navOpen ? " nav-backdrop--visible" : ""}`}
        aria-label="Закрыть меню"
        aria-hidden={!navOpen}
        tabIndex={navOpen ? 0 : -1}
        onClick={() => setNavOpen(false)}
      />
      <header className="layout__header">
        <div className="layout__header-inner">
          <NavLink to="/" className="brand" end>
            Kyrg Exp
          </NavLink>
          <div className="layout__header-right">
            <nav
              id="site-nav"
              className={`nav${navOpen ? " nav--open" : ""}`}
              aria-label="Основное меню"
            >
              <NavLink to="/" className={linkClass} end>
                Главная
              </NavLink>
              <NavLink to="/tours" className={linkClass}>
                Туры
              </NavLink>
              <NavLink to="/destinations" className={linkClass}>
                Виды туров
              </NavLink>
              <NavLink to="/about" className={linkClass}>
                О нас
              </NavLink>
              <NavLink to="/news" className={linkClass}>
                Новости
              </NavLink>
              <NavLink to="/contact" className={linkClass}>
                Контакты
              </NavLink>
            </nav>
            <ThemeToggle />
            <button
              type="button"
              className={`nav-burger${navOpen ? " nav-burger--open" : ""}`}
              aria-expanded={navOpen}
              aria-controls="site-nav"
              onClick={() => setNavOpen((o) => !o)}
            >
              <span className="visually-hidden">
                {navOpen ? "Закрыть меню" : "Открыть меню"}
              </span>
              <span className="nav-burger__lines" aria-hidden>
                <span className="nav-burger__bar" />
                <span className="nav-burger__bar" />
                <span className="nav-burger__bar" />
              </span>
            </button>
          </div>
        </div>
      </header>
      <main className="layout__main">
        <Outlet />
      </main>
      <footer className="layout__footer">
        Турагентство по Кыргызстану · данные синхронизируются с сервером
      </footer>
    </div>
  );
}
