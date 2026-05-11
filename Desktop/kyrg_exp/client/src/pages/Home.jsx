import { useRef } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  fetchDestinations,
  fetchHomeContent,
  fetchNews,
  fetchTours,
} from "../api.js";
import { MediaFrame } from "../components/MediaFrame.jsx";
import { HomeHeroCarousel } from "../components/HomeHeroCarousel.jsx";
import { Reveal } from "../components/Reveal.jsx";
import {
  AGENCY_GREETING,
  HERO_CAROUSEL_SLIDES,
  HOME_ABOUT,
} from "../data/promo.js";
import { useMosaicCarouselAutoplay } from "../hooks/useMosaicCarouselAutoplay.js";
import { formatPublishedDate } from "../lib/formatDate.js";
import { DEFAULT_HERO, resolveDestinationCover, resolveTourImage } from "../lib/images.js";

const MOSAIC_MAX = 7;

const MOSAIC_LAYOUT_CLASS = {
  2: " home-mosaic-strip__grid--mosaic2",
  3: " home-mosaic-strip__grid--mosaic3",
  4: " home-mosaic-strip__grid--mosaic4",
  5: " home-mosaic-strip__grid--mosaic5",
  6: " home-mosaic-strip__grid--mosaic6",
  7: " home-mosaic-strip__grid--mosaic7",
};

export function Home() {
  const mosaicScrollRef = useRef(null);

  const tours = useQuery({
    queryKey: ["tours"],
    queryFn: fetchTours,
  });

  const homeContent = useQuery({
    queryKey: ["home-content"],
    queryFn: fetchHomeContent,
    staleTime: 60_000,
  });

  const destinations = useQuery({
    queryKey: ["destinations"],
    queryFn: fetchDestinations,
    staleTime: 60_000,
  });

  const latestNews = useQuery({
    queryKey: ["news", 3],
    queryFn: () => fetchNews(3),
    staleTime: 60_000,
  });

  const featured = (tours.data ?? []).filter((t) => t.highlight).slice(0, 3);
  const mosaicDest = (destinations.data ?? []).slice(0, MOSAIC_MAX);
  const mosaicCount = mosaicDest.length;
  const mosaicBento = [2, 3, 4, 5, 6, 7].includes(mosaicCount);
  const mosaicLayoutClass = MOSAIC_LAYOUT_CLASS[mosaicCount] ?? "";
  const mosaicReady = destinations.isSuccess && mosaicDest.length > 0;
  useMosaicCarouselAutoplay(mosaicScrollRef, mosaicDest.length, mosaicReady);
  const g = homeContent.data?.greeting ?? AGENCY_GREETING;
  const heroSlideUrls =
    homeContent.data?.carouselSlides?.length > 0
      ? homeContent.data.carouselSlides.map((s) => s.imageUrl)
      : HERO_CAROUSEL_SLIDES;

  return (
    <>
      <HomeHeroCarousel slideUrls={heroSlideUrls}>
        <Reveal>
          <div className="home-hero-carousel__inner home-hero-carousel__inner--minimal">
            <p className="home-welcome__kicker">{g.kicker}</p>
            <h1 className="home-welcome__title">{g.title}</h1>
            <p className="home-welcome__cta home-hero-carousel__cta">
              <Link to="/tours" className="btn">
                Смотреть туры
              </Link>
              <Link to="/contact" className="btn btn--ghost">
                Связаться с нами
              </Link>
            </p>
          </div>
        </Reveal>
      </HomeHeroCarousel>

      {destinations.isSuccess && mosaicDest.length > 0 ? (
        <section
          className="home-mosaic-strip home-mosaic-strip--bento"
          aria-labelledby="home-mosaic-heading"
        >
          <h2 id="home-mosaic-heading" className="home-mosaic-strip__label">
            Виды туров
          </h2>
          <div className="home-mosaic-strip__board home-mosaic-strip__board--snap">
            <div
              ref={mosaicScrollRef}
              className={`home-mosaic-strip__grid home-mosaic-strip__grid--count-${mosaicCount}${mosaicLayoutClass} home-mosaic-strip__grid--snap`}
              aria-label="Виды туров, карусель с автопрокруткой каждые 3 секунды; можно листать вручную"
            >
              {mosaicDest.map((d, i) => (
                <Link
                  key={d.id}
                  to={`/destinations/${d.slug}`}
                  className="home-mosaic-tile"
                >
                  <div className="home-mosaic-tile__media">
                    <MediaFrame
                      src={resolveDestinationCover(d)}
                      alt={d.nameRu}
                      ratio={mosaicBento ? "4/3" : "3/4"}
                      priority={i < 3}
                      frameClass="home-mosaic-tile__frame"
                    />
                  </div>
                  <div className="home-mosaic-tile__overlay">
                    <span className="home-mosaic-tile__chip">Подробнее</span>
                    <h3 className="home-mosaic-tile__title">{d.nameRu}</h3>
                    <p className="home-mosaic-tile__descr">{d.shortText}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
          <p className="home-mosaic-strip__footer">
            <Link to="/destinations" className="btn btn--ghost">
              Все виды туров
            </Link>
          </p>
        </section>
      ) : null}

      <section className="home-about" aria-labelledby="home-about-heading">
        <div className="home-about__inner">
          <Reveal className="home-about__col home-about__col--text">
            <div className="home-about__text">
              <p className="home-about__kicker">{HOME_ABOUT.kicker}</p>
              <h2 id="home-about-heading" className="home-about__title">
                {HOME_ABOUT.title}
              </h2>
              <p className="home-about__lead">{HOME_ABOUT.lead}</p>
              <ul className="home-about__list">
                {HOME_ABOUT.bullets.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              <p className="home-about__actions">
                <Link to="/about" className="btn btn--ghost">
                  Подробнее о нас
                </Link>
                <Link to="/contact" className="btn">
                  Связаться
                </Link>
              </p>
            </div>
          </Reveal>
          <Reveal className="home-about__col home-about__col--visual" delay={100}>
            <figure className="home-about__figure">
              <div className="home-about__media">
                <MediaFrame
                  src={HOME_ABOUT.imageUrl}
                  alt={HOME_ABOUT.imageAlt}
                  ratio="4/5"
                  frameClass="home-about__frame media-frame--kb"
                />
              </div>
            </figure>
          </Reveal>
        </div>
      </section>

      <Reveal as="section">
        <h2>Избранные туры</h2>
        {tours.isLoading && <div className="state">Загрузка…</div>}
        {tours.isError && (
          <div className="state state--error">
            Не удалось загрузить туры. Убедитесь, что API запущен (порт 4000).
          </div>
        )}
        {tours.isSuccess && (
          <div className="grid grid--3">
            {featured.map((t, i) => (
              <Reveal key={t.id} delay={i * 80}>
                <article className="card card--media">
                  <Link
                    to={`/tours/${t.slug}`}
                    className="card__media-link"
                  >
                    <MediaFrame
                      src={resolveTourImage(t)}
                      alt={t.titleRu}
                      ratio="4/3"
                    />
                  </Link>
                  <div className="card__body">
                    <h3 className="card__title">
                      <Link to={`/tours/${t.slug}`}>{t.titleRu}</Link>
                    </h3>
                    <div className="card__meta">
                      {t.destinationName ?? "Кыргызстан"} · {t.durationDays}{" "}
                      дн. · от {t.priceFrom} {t.currency}
                    </div>
                    <p>{t.descriptionRu.slice(0, 120)}…</p>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        )}
        <p style={{ marginTop: "2rem" }}>
          <Link to="/tours" className="btn">
            Все туры
          </Link>
        </p>
      </Reveal>

      <section className="home-news" aria-labelledby="home-news-heading">
        <div className="home-news__head">
          <h2 id="home-news-heading" className="home-news__title">
            Новости
          </h2>
          {latestNews.isSuccess && (latestNews.data?.length ?? 0) > 0 ? (
            <Link to="/news" className="home-news__all">
              Все новости
            </Link>
          ) : null}
        </div>
        {latestNews.isLoading && (
          <div className="state home-news__state">Загрузка новостей…</div>
        )}
        {latestNews.isError && (
          <div className="state state--error home-news__state">
            Не удалось загрузить новости.
          </div>
        )}
        {latestNews.isSuccess && (latestNews.data?.length ?? 0) === 0 ? (
          <p className="state home-news__state">Новости скоро появятся.</p>
        ) : null}
        {latestNews.isSuccess && (latestNews.data?.length ?? 0) > 0 ? (
          <div className="home-news__grid">
            {latestNews.data.map((item, i) => (
              <Reveal key={item.id} delay={i * 70}>
                <article className="home-news-card">
                  <Link
                    to={`/news/${item.slug}`}
                    className="home-news-card__media-link"
                  >
                    <MediaFrame
                      src={item.imageUrl || DEFAULT_HERO}
                      alt={item.titleRu}
                      ratio="16/10"
                      frameClass="home-news-card__frame media-frame--kb"
                    />
                  </Link>
                  <div className="home-news-card__body">
                    <time
                      className="home-news-card__date"
                      dateTime={item.publishedAt}
                    >
                      {formatPublishedDate(item.publishedAt)}
                    </time>
                    <h3 className="home-news-card__item-title">
                      <Link to={`/news/${item.slug}`}>{item.titleRu}</Link>
                    </h3>
                    <p className="home-news-card__excerpt">{item.summaryRu}</p>
                    <Link
                      to={`/news/${item.slug}`}
                      className="home-news-card__read"
                    >
                      Читать
                    </Link>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        ) : null}
        {latestNews.isSuccess && (latestNews.data?.length ?? 0) > 0 ? (
          <p className="home-news__footer">
            <Link to="/news" className="btn btn--ghost">
              Архив новостей
            </Link>
          </p>
        ) : null}
      </section>
    </>
  );
}
