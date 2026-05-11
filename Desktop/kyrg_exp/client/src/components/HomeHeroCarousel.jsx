import { useEffect, useState } from "react";
import {
  HERO_CAROUSEL_INTERVAL_MS,
  HERO_CAROUSEL_SLIDES,
} from "../data/promo.js";

export function HomeHeroCarousel({ slideUrls, children }) {
  const fromProps = slideUrls?.filter(Boolean) ?? [];
  const slides =
    fromProps.length > 0 ? fromProps : HERO_CAROUSEL_SLIDES.filter(Boolean);
  const [active, setActive] = useState(0);

  useEffect(() => {
    setActive(0);
  }, [slides.join("|")]);

  useEffect(() => {
    if (slides.length < 2) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq.matches) return;
    const t = setInterval(() => {
      setActive((i) => (i + 1) % slides.length);
    }, HERO_CAROUSEL_INTERVAL_MS);
    return () => clearInterval(t);
  }, [slides.length, slides.join("|")]);

  return (
    <section
      className="home-hero-carousel"
      aria-label="Kyrg Exp — главный баннер"
    >
      <div className="home-hero-carousel__slides" aria-hidden="true">
        {slides.map((src, i) => (
          <div
            key={`${src}-${i}`}
            className={`home-hero-carousel__slide${i === active ? " is-active" : ""}`}
            style={{ backgroundImage: `url(${src})` }}
          />
        ))}
      </div>
      <div className="home-hero-carousel__scrim" aria-hidden="true" />
      {slides.length > 1 ? (
        <div
          className="home-hero-carousel__dots"
          aria-hidden="true"
          role="presentation"
        >
          {slides.map((_, i) => (
            <span
              key={i}
              className={`home-hero-carousel__dot${i === active ? " is-active" : ""}`}
            />
          ))}
        </div>
      ) : null}
      <div className="home-hero-carousel__content">{children}</div>
    </section>
  );
}
