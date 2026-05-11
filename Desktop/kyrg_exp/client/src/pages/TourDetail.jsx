import { Link, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { fetchTourBySlug } from "../api.js";
import { MediaFrame } from "../components/MediaFrame.jsx";
import { Reveal } from "../components/Reveal.jsx";
import { resolveTourImage } from "../lib/images.js";

export function TourDetail() {
  const { slug } = useParams();
  const q = useQuery({
    queryKey: ["tour", slug],
    queryFn: () => fetchTourBySlug(slug),
    enabled: Boolean(slug),
  });

  if (q.isLoading) {
    return <div className="state">Загрузка тура…</div>;
  }
  if (q.isError) {
    const notFound = q.error?.status === 404;
    return (
      <div className="state state--error">
        {notFound ? "Тур не найден." : "Ошибка загрузки."}{" "}
        <Link to="/tours">К списку</Link>
      </div>
    );
  }

  const t = q.data;
  const img = resolveTourImage(t);

  return (
    <>
      <p>
        <Link to="/tours">← Все туры</Link>
      </p>
      <Reveal>
        <div className="tour-hero">
          <MediaFrame
            src={img}
            alt={t.titleRu}
            ratio="21/9"
            frameClass="media-frame--kb"
            priority
          />
        </div>
        <h1>{t.titleRu}</h1>
        <p className="meta-row">
          <span className="pill">{t.destinationName ?? "Кыргызстан"}</span>
          <span>
            {t.durationDays} дн. · от {t.priceFrom} {t.currency}
          </span>
        </p>
        <div className="prose" style={{ marginTop: "1.5rem" }}>
          <p style={{ color: "var(--text)", whiteSpace: "pre-line" }}>
            {t.descriptionRu}
          </p>
        </div>
      </Reveal>
    </>
  );
}
