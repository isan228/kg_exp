import { HERO_MOSAIC } from "../lib/images.js";

const U = (id, params = "w=1600&q=82&auto=format&fit=crop") =>
  `https://images.unsplash.com/${id}?${params}`;

/**
 * Картинки главного баннера (сменяются автоматически).
 * Можно заменить на свои URL или пути /uploads/…
 */
export const HERO_CAROUSEL_SLIDES = [
  ...HERO_MOSAIC,
  U("photo-1519681393784-d120267936ba"),
  U("photo-1551632811-561732d1e306"),
  U("photo-1504280390367-361c6d9f38f4"),
];

/** Интервал смены слайда, мс */
export const HERO_CAROUSEL_INTERVAL_MS = 5500;

/** Опционально: видео для других страниц / блоков */
export const PROMO_YOUTUBE_ID = "";

export const PROMO_MP4_URL = "";

export const AGENCY_GREETING = {
  kicker: "Kyrg Exp",
  title: "Кыргызстан",
  paragraphs: [
    "Индивидуальные маршруты: озёра, перевалы, юрты и города — соберём поездку под ваши даты без лишней суеты.",
  ],
  signature: "Команда Kyrg Exp",
};

/** Текст и медиа блока «О нас» на главной */
export const HOME_ABOUT = {
  kicker: "О нас",
  title: "Маршруты по Кыргызстану — честно и по делу",
  lead:
    "Kyrg Exp — небольшая команда, которая собирает поездки под ваши даты: горы, озёра, юрты и города — без навязанных шопингов и лишней суеты.",
  bullets: [
    "Гиды и водители с опытом в горах и на высокогорье",
    "Помогаем с жильём — от отелей до юртов, трансферами и разрешениями",
    "Гибкий формат: однодневные выезды и многодневные кольцевые маршруты",
  ],
  imageUrl: U("photo-1439066615861-d1af74d74000"),
  imageAlt: "Иссык-Куль и горный берег",
};
