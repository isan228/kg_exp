import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { fetchAdminSummary } from "../../api/auth.js";
import { AdminDestinationsCrud } from "./AdminDestinationsCrud.jsx";
import { AdminHomeContent } from "./AdminHomeContent.jsx";
import { AdminToursCrud } from "./AdminToursCrud.jsx";

const TABS = [
  { id: "home", label: "Главная страница" },
  { id: "destinations", label: "Виды туров" },
  { id: "tours", label: "Туры" },
];

export function AdminDashboard({ user, onLogout }) {
  const [tab, setTab] = useState("home");
  const summary = useQuery({
    queryKey: ["admin", "summary"],
    queryFn: fetchAdminSummary,
  });

  return (
    <div className="admin-dashboard">
      <header className="admin-dashboard__header">
        <div>
          <h1 className="admin-dashboard__title">Панель администратора</h1>
          <p className="admin-dashboard__user">
            Вы вошли как <strong>{user.username}</strong>
          </p>
        </div>
        <div className="admin-dashboard__actions">
          <Link to="/" className="btn btn--ghost">
            На сайт
          </Link>
          <button type="button" className="btn" onClick={onLogout}>
            Выйти
          </button>
        </div>
      </header>

      <section className="admin-stats">
        {summary.isLoading && <p className="admin-muted">Загрузка сводки…</p>}
        {summary.isError && (
          <p className="admin-form__error">Не удалось загрузить сводку.</p>
        )}
        {summary.isSuccess && (
          <div className="admin-stats__grid">
            <div className="admin-stat">
              <span className="admin-stat__value">{summary.data.toursCount}</span>
              <span className="admin-stat__label">туров в каталоге</span>
            </div>
            <div className="admin-stat">
              <span className="admin-stat__value">
                {summary.data.destinationsCount}
              </span>
              <span className="admin-stat__label">видов туров</span>
            </div>
            <div className="admin-stat admin-stat--wide">
              <span className="admin-stat__label">Последнее обновление данных</span>
              <span className="admin-stat__value admin-stat__value--sm">
                {summary.data.lastUpdated
                  ? new Date(summary.data.lastUpdated).toLocaleString("ru-RU")
                  : "—"}
              </span>
            </div>
          </div>
        )}
      </section>

      <div className="admin-tabs" role="tablist" aria-label="Разделы админки">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            id={`admin-tab-${t.id}`}
            aria-selected={tab === t.id}
            aria-controls={`admin-panel-${t.id}`}
            className={`admin-tab${tab === t.id ? " admin-tab--active" : ""}`}
            onClick={() => setTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div
        id="admin-panel-home"
        role="tabpanel"
        aria-labelledby="admin-tab-home"
        hidden={tab !== "home"}
        className="admin-tab-panel"
      >
        {tab === "home" ? <AdminHomeContent /> : null}
      </div>
      <div
        id="admin-panel-destinations"
        role="tabpanel"
        aria-labelledby="admin-tab-destinations"
        hidden={tab !== "destinations"}
        className="admin-tab-panel"
      >
        {tab === "destinations" ? <AdminDestinationsCrud /> : null}
      </div>
      <div
        id="admin-panel-tours"
        role="tabpanel"
        aria-labelledby="admin-tab-tours"
        hidden={tab !== "tours"}
        className="admin-tab-panel"
      >
        {tab === "tours" ? <AdminToursCrud /> : null}
      </div>
    </div>
  );
}
