import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { fetchNews } from "../api.js";
import { MediaFrame } from "../components/MediaFrame.jsx";
import { Reveal } from "../components/Reveal.jsx";
import { formatPublishedDate } from "../lib/formatDate.js";
import { DEFAULT_HERO } from "../lib/images.js";

export function NewsList() {
  const q = useQuery({
    queryKey: ["news", "all"],
    queryFn: () => fetchNews(50),
    staleTime: 60_000,
  });

  if (q.isLoading) {
    return <div className="state">Загрузка новостей…</div>;
  }
  if (q.isError) {
    return (
      <div className="state state--error">
        Не удалось загрузить новости. Проверьте, что API доступен.
      </div>
    );
  }

  const items = q.data ?? [];

  return (
    <>
      <Reveal>
        <p className="home-about__kicker news-page__kicker">Новости</p>
        <h1>Новости и заметки</h1>
        <p className="news-page__lead">
          Короткие материалы о сезоне, маршрутах и практических деталях поездок.
        </p>
      </Reveal>

      {items.length === 0 ? (
        <p className="state">Пока нет опубликованных новостей.</p>
      ) : (
        <ul className="news-list">
          {items.map((item, i) => (
            <li key={item.id}>
              <Reveal delay={i * 60}>
                <article className="news-list__card">
                  <Link
                    to={`/news/${item.slug}`}
                    className="news-list__media-link"
                  >
                    <MediaFrame
                      src={item.imageUrl || DEFAULT_HERO}
                      alt={item.titleRu}
                      ratio="16/9"
                      frameClass="news-list__frame media-frame--kb"
                    />
                  </Link>
                  <div className="news-list__body">
                    <time
                      className="news-list__date"
                      dateTime={item.publishedAt}
                    >
                      {formatPublishedDate(item.publishedAt)}
                    </time>
                    <h2 className="news-list__title">
                      <Link to={`/news/${item.slug}`}>{item.titleRu}</Link>
                    </h2>
                    <p className="news-list__summary">{item.summaryRu}</p>
                    <Link
                      to={`/news/${item.slug}`}
                      className="news-list__more"
                    >
                      Читать далее
                    </Link>
                  </div>
                </article>
              </Reveal>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
