import { Link, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { fetchDestinationWithTours } from "../api.js";
import { MediaFrame } from "../components/MediaFrame.jsx";
import { Reveal } from "../components/Reveal.jsx";
import { resolveDestinationCover, resolveTourImage } from "../lib/images.js";

export function DestinationTours() {
  const { slug } = useParams();

  const q = useQuery({
    queryKey: ["destination", slug, "tours"],
    queryFn: () => fetchDestinationWithTours(slug),
    enabled: Boolean(slug),
  });

  if (!slug) {
    return <p className="state state--error">Не указан адрес вида тура.</p>;
  }

  return (
    <>
      <p style={{ marginBottom: "1rem" }}>
        <Link to="/destinations" className="btn btn--ghost">
          ← Все виды туров
        </Link>
      </p>

      {q.isLoading && <div className="state">Загрузка…</div>}
      {q.isError && (
        <div className="state state--error">
          {q.error?.status === 404
            ? "Такой вид тура не найден."
            : "Не удалось загрузить данные."}
        </div>
      )}

      {q.isSuccess && (
        <>
          <Reveal>
            <header className="destination-tours__header">
              <div className="destination-tours__hero">
                <MediaFrame
                  src={resolveDestinationCover(q.data.destination)}
                  alt={q.data.destination.nameRu}
                  ratio="21/9"
                  priority
                />
              </div>
              <h1>{q.data.destination.nameRu}</h1>
              <p className="destination-tours__lead">
                {q.data.destination.shortText}
              </p>
            </header>
          </Reveal>

          <h2 className="destination-tours__h2">Туры этого вида</h2>

          {!q.data.tours.length ? (
            <p className="state">
              Пока нет туров, привязанных к этому виду. Загляните в{" "}
              <Link to="/tours">общий каталог</Link>.
            </p>
          ) : (
            <div className="grid grid--2">
              {q.data.tours.map((t, i) => (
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
                      <h3 className="card__title">
                        <Link to={`/tours/${t.slug}`}>{t.titleRu}</Link>
                      </h3>
                      <div className="card__meta">
                        {t.durationDays} дн. · от {t.priceFrom} {t.currency}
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
      )}
    </>
  );
}
