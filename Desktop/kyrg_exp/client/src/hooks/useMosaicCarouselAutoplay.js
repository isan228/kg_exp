import { useEffect } from "react";

const MOBILE_MQ = "(max-width: 699px)";
const REDUCE_MQ = "(prefers-reduced-motion: reduce)";
/** Пауза на слайде после того, как медленный скролл закончился */
const PAUSE_ON_SLIDE_MS = 2400;
const PAUSE_AFTER_INTERACTION_MS = 12000;
/** Длительность одного «проезда» к следующему слайду — равномерный скролл, не «переход» */
const SCROLL_DURATION_MS = 4200;

/**
 * Автопрокрутка карусели «Виды туров» на мобилке: линейный скролл scrollLeft,
 * следующий шаг только после окончания скролла + паузы (без setInterval поверх анимации).
 */
export function useMosaicCarouselAutoplay(scrollRef, itemCount, enabled) {
  useEffect(() => {
    if (!enabled || itemCount < 2) return;
    const el = scrollRef.current;
    if (!el) return;

    const mqMobile = window.matchMedia(MOBILE_MQ);
    const mqReduce = window.matchMedia(REDUCE_MQ);
    let pauseUntil = 0;
    let scrollAnimRaf = null;
    let cycleTimeoutId = null;

    const cancelScrollAnim = () => {
      if (scrollAnimRaf !== null) {
        cancelAnimationFrame(scrollAnimRaf);
        scrollAnimRaf = null;
      }
    };

    const clearCycle = () => {
      if (cycleTimeoutId !== null) {
        clearTimeout(cycleTimeoutId);
        cycleTimeoutId = null;
      }
    };

    /** Равномерная прокрутка (как медленный скролл), без ease — не «перескок» в конце */
    const smoothScrollTo = (targetLeft, onDone) => {
      cancelScrollAnim();
      const startLeft = el.scrollLeft;
      const dist = targetLeft - startLeft;
      if (Math.abs(dist) < 0.5) {
        onDone?.();
        return;
      }
      const t0 = performance.now();

      const tick = (now) => {
        const t = Math.min(1, (now - t0) / SCROLL_DURATION_MS);
        el.scrollLeft = startLeft + dist * t;
        if (t < 1) {
          scrollAnimRaf = requestAnimationFrame(tick);
        } else {
          scrollAnimRaf = null;
          onDone?.();
        }
      };
      scrollAnimRaf = requestAnimationFrame(tick);
    };

    const canAutoplay = () =>
      mqMobile.matches &&
      itemCount >= 2 &&
      document.visibilityState === "visible" &&
      !mqReduce.matches;

    const stepPx = () => {
      const first = el.querySelector(":scope > .home-mosaic-tile");
      if (!first) return 0;
      const g = getComputedStyle(el).gap;
      const gap = parseFloat(g) || 0;
      return first.offsetWidth + gap;
    };

    const advance = () => {
      if (!canAutoplay()) return;
      if (Date.now() < pauseUntil) {
        clearCycle();
        cycleTimeoutId = window.setTimeout(() => {
          cycleTimeoutId = null;
          advance();
        }, Math.max(80, pauseUntil - Date.now()));
        return;
      }

      const tiles = el.querySelectorAll(":scope > .home-mosaic-tile");
      if (tiles.length < 2) return;
      const delta = stepPx();
      if (delta <= 0) return;
      const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
      let next = el.scrollLeft + delta;
      if (next >= maxScroll - 2) next = 0;

      smoothScrollTo(next, () => {
        if (!canAutoplay()) return;
        clearCycle();
        cycleTimeoutId = window.setTimeout(() => {
          cycleTimeoutId = null;
          advance();
        }, PAUSE_ON_SLIDE_MS);
      });
    };

    const bumpPause = () => {
      pauseUntil = Date.now() + PAUSE_AFTER_INTERACTION_MS;
      cancelScrollAnim();
      clearCycle();
      if (canAutoplay()) {
        cycleTimeoutId = window.setTimeout(() => {
          cycleTimeoutId = null;
          advance();
        }, PAUSE_AFTER_INTERACTION_MS);
      }
    };

    const arm = () => {
      clearCycle();
      cancelScrollAnim();
      if (!canAutoplay()) return;
      cycleTimeoutId = window.setTimeout(() => {
        cycleTimeoutId = null;
        advance();
      }, PAUSE_ON_SLIDE_MS);
    };

    const onMq = () => arm();
    const onVis = () => {
      if (document.visibilityState === "hidden") {
        clearCycle();
        cancelScrollAnim();
      } else {
        arm();
      }
    };

    el.addEventListener("pointerdown", bumpPause);
    el.addEventListener("touchstart", bumpPause, { passive: true });
    el.addEventListener("wheel", bumpPause, { passive: true });

    mqMobile.addEventListener("change", onMq);
    mqReduce.addEventListener("change", onMq);
    document.addEventListener("visibilitychange", onVis);

    arm();

    return () => {
      el.removeEventListener("pointerdown", bumpPause);
      el.removeEventListener("touchstart", bumpPause);
      el.removeEventListener("wheel", bumpPause);
      mqMobile.removeEventListener("change", onMq);
      mqReduce.removeEventListener("change", onMq);
      document.removeEventListener("visibilitychange", onVis);
      cancelScrollAnim();
      clearCycle();
    };
  }, [scrollRef, itemCount, enabled]);
}
