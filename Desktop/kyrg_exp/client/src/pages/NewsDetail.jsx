import { Link, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { fetchNewsBySlug } from "../api.js";
import { MediaFrame } from "../components/MediaFrame.jsx";
import { Reveal } from "../components/Reveal.jsx";
import { formatPublishedDate } from "../lib/formatDate.js";
import { DEFAULT_HERO } from "../lib/images.js";

export function NewsDetail() {
  const { slug } = useParams();
  const q = useQuery({
    queryKey: ["news", slug],
    queryFn: () => fetchNewsBySlug(slug),
    enabled: Boolean(slug),
  });

  if (q.isLoading) {
    return <div className="state">Загрузка…</div>;
  }
  if (q.isError) {
    const notFound = q.error?.status === 404;
    return (
      <div className="state state--error">
        {notFound ? "Материал не найден." : "Ошибка загрузки."}{" "}
        <Link to="/news">К новостям</Link>
      </div>
    );
  }

  const n = q.data;
  const img = n.imageUrl || DEFAULT_HERO;

  return (
    <>
      <p>
        <Link to="/news">← Все новости</Link>
      </p>
      <Reveal>
        <article className="news-article">
          <header className="news-article__header">
            <time
              className="news-article__date"
              dateTime={n.publishedAt}
            >
              {formatPublishedDate(n.publishedAt)}
            </time>
            <h1 className="news-article__title">{n.titleRu}</h1>
            <p className="news-article__summary">{n.summaryRu}</p>
          </header>
          <div className="news-article__hero">
            <MediaFrame
              src={img}
              alt={n.titleRu}
              ratio="21/9"
              frameClass="media-frame--kb"
              priority
            />
          </div>
          <div className="prose news-article__body">
            <p style={{ color: "var(--text)", whiteSpace: "pre-line" }}>
              {n.bodyRu}
            </p>
          </div>
        </article>
      </Reveal>
    </>
  );
}
