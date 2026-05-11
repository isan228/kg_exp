import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { fetchMetaUpdated, fetchTours } from "../api.js";
import { MediaFrame } from "../components/MediaFrame.jsx";
import { Reveal } from "../components/Reveal.jsx";
import { resolveTourImage } from "../lib/images.js";

export function Tours() {
  const meta = useQuery({
    queryKey: ["meta", "updated"],
    queryFn: fetchMetaUpdated,
  });
  const tours = useQuery({
    queryKey: ["tours"],
    queryFn: fetchTours,
  });

  return (
    <>
      <Reveal>
        <h1>Туры</h1>
        <p>
          Каталог подгружается из базы и обновляется в фоне (React Query,
          интервал ~60 с). Карточки с фото — из PostgreSQL или резервных
          подстановок.
        </p>
        <p className="meta-row" style={{ marginBottom: "1.5rem" }}>
          <span className="pill">lastUpdated</span>
          <span>
            {meta.isLoading
              ? "…"
              : meta.data?.lastUpdated
                ? new Date(meta.data.lastUpdated).toLocaleString("ru-RU")
                : "—"}
          </span>
        </p>
      </Reveal>

      {tours.isLoading && <div className="state">Загрузка…</div>}
      {tours.isError && (
        <div className="state state--error">Ошибка загрузки списка туров.</div>
      )}
      {tours.isSuccess && (
        <div className="grid grid--2">
          {tours.data.map((t, i) => (
            <Reveal key={t.id} delay={i * 60}>
              <article className="card card--media">
                <Link to={`/tours/${t.slug}`} className="card__media-link">
                  <MediaFrame
                    src={resolveTourImage(t)}
                    alt={t.titleRu}
                    ratio="16/10"
                  />
                </Link>
                <div className="card__body">
                  <h2 className="card__title">
                    <Link to={`/tours/${t.slug}`}>{t.titleRu}</Link>
                  </h2>
                  <div className="card__meta">
                    {t.destinationName} · {t.durationDays} дн. · от{" "}
                    {t.priceFrom} {t.currency}
                    {t.highlight ? " · избранное" : ""}
                  </div>
                  <p>{t.descriptionRu}</p>
                  <Link to={`/tours/${t.slug}`} className="btn btn--ghost">
                    Подробнее
                  </Link>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      )}
    </>
  );
}
