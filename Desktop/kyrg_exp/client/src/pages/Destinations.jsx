import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { fetchDestinations } from "../api.js";
import { MediaFrame } from "../components/MediaFrame.jsx";
import { Reveal } from "../components/Reveal.jsx";
import { resolveDestinationCover } from "../lib/images.js";

export function Destinations() {
  const q = useQuery({
    queryKey: ["destinations"],
    queryFn: fetchDestinations,
  });

  return (
    <>
      <Reveal>
        <h1>Виды туров</h1>
        <p>
          Выберите вид тура — откроется список связанных поездок из каталога.
        </p>
      </Reveal>
      {q.isLoading && <div className="state">Загрузка…</div>}
      {q.isError && (
        <div className="state state--error">
          Не удалось загрузить виды туров.
        </div>
      )}
      {q.isSuccess && (
        <div className="dest-grid">
          {q.data.map((d, i) => (
            <Reveal key={d.id} delay={i * 70}>
              <Link
                to={`/destinations/${d.slug}`}
                className="dest-card-link"
              >
                <article className="dest-card">
                  <MediaFrame
                    src={resolveDestinationCover(d)}
                    alt={d.nameRu}
                    ratio="1/1"
                  />
                  <div className="dest-card__text">
                    <h2
                      className="card__title"
                      style={{ marginBottom: "0.5rem" }}
                    >
                      {d.nameRu}
                    </h2>
                    <p style={{ margin: 0 }}>{d.shortText}</p>
                    <span className="dest-card-link__cta">Смотреть туры →</span>
                  </div>
                </article>
              </Link>
            </Reveal>
          ))}
        </div>
      )}
    </>
  );
}
