import "dotenv/config";
import { pool } from "../db.js";

const sql = `
CREATE TABLE IF NOT EXISTS destinations (
  id SERIAL PRIMARY KEY,
  slug VARCHAR(80) UNIQUE NOT NULL,
  name_ru VARCHAR(200) NOT NULL,
  short_text TEXT NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS tours (
  id SERIAL PRIMARY KEY,
  destination_id INTEGER REFERENCES destinations(id) ON DELETE SET NULL,
  slug VARCHAR(100) UNIQUE NOT NULL,
  title_ru VARCHAR(240) NOT NULL,
  description_ru TEXT NOT NULL,
  duration_days INTEGER NOT NULL DEFAULT 1,
  price_from INTEGER NOT NULL DEFAULT 0,
  currency VARCHAR(8) NOT NULL DEFAULT 'USD',
  highlight BOOLEAN NOT NULL DEFAULT FALSE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_tours_destination ON tours(destination_id);
CREATE INDEX IF NOT EXISTS idx_tours_highlight ON tours(highlight);

ALTER TABLE destinations ADD COLUMN IF NOT EXISTS cover_image_url TEXT;
ALTER TABLE tours ADD COLUMN IF NOT EXISTS image_url TEXT;

INSERT INTO destinations (slug, name_ru, short_text)
VALUES
  ('bishkek', 'Бишкек и Чуйская долина', 'Столица, музеи, базары и горные выезды на один день.'),
  ('issyk-kul', 'Иссык-Куль', 'Озеро, пляжи, горные курорты и этнотуры по южному берегу.'),
  ('song-kul', 'Сон-Куль', 'Высокогорное озеро, юрточные лагеря и кочевой быт.'),
  ('osh', 'Ош и юг', 'Сулайман-Тоо, базары и дорога в Ферганскую долину.'),
  ('trekking', 'Горные треккинги', 'Однодневные и многодневные походы: гребни, перевалы и альпийские пастбища.'),
  ('culture', 'Этно и культура', 'Юрты, национальная кухня, ремёсла и встречи с хозяевами долин.'),
  ('photo', 'Фото и рассветы', 'Рассветы и золотой час в горах, ночное небо и спокойные кадры с гидом.')
ON CONFLICT (slug) DO NOTHING;

INSERT INTO tours (destination_id, slug, title_ru, description_ru, duration_days, price_from, highlight)
SELECT d.id, v.slug, v.title, v.descr, v.days, v.price, v.hl
FROM destinations d
JOIN (VALUES
  ('bishkek', 'city-classic', 'Бишкек за 2 дня: город и Ала-Арча', 'Обзорная экскурсия, Национальный парк Ала-Арча, дегустация национальной кухни.', 2, 180, TRUE),
  ('issyk-kul', 'lake-ring', 'Кольцо Иссык-Куля', 'Чолпон-Ата, Семёновское ущелье, петроглифы, виды на Тянь-Шань.', 5, 520, TRUE),
  ('song-kul', 'yurt-stay', 'Сон-Куль: ночёвка в юрте', 'Переезд через перевал, конная прогулка, звёздное небо на высоте 3000 м.', 3, 390, TRUE),
  ('osh', 'sulaiman', 'Ош: дух юга', 'Гора Сулайман-Тоо, базар, мастер-класс по лепёшкам.', 2, 150, FALSE)
) AS v(dest_slug, slug, title, descr, days, price, hl)
  ON d.slug = v.dest_slug
ON CONFLICT (slug) DO NOTHING;

UPDATE destinations SET cover_image_url = 'https://images.unsplash.com/photo-1511593358241-7eea1f3c84e5?w=1200&q=80&auto=format&fit=crop'
  WHERE slug = 'bishkek';
UPDATE destinations SET cover_image_url = 'https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=1200&q=80&auto=format&fit=crop'
  WHERE slug = 'issyk-kul';
UPDATE destinations SET cover_image_url = 'https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=1200&q=80&auto=format&fit=crop'
  WHERE slug = 'song-kul';
UPDATE destinations SET cover_image_url = 'https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?w=1200&q=80&auto=format&fit=crop'
  WHERE slug = 'osh';
UPDATE destinations SET cover_image_url = 'https://images.unsplash.com/photo-1551632811-561732d1e306?w=1200&q=80&auto=format&fit=crop'
  WHERE slug = 'trekking';
UPDATE destinations SET cover_image_url = 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1200&q=80&auto=format&fit=crop'
  WHERE slug = 'culture';
UPDATE destinations SET cover_image_url = 'https://images.unsplash.com/photo-1519681393784-d120267936ba?w=1200&q=80&auto=format&fit=crop'
  WHERE slug = 'photo';

UPDATE tours SET image_url = 'https://images.unsplash.com/photo-1551632811-561732d1e306?w=1200&q=80&auto=format&fit=crop'
  WHERE slug = 'city-classic' AND (image_url IS NULL OR image_url = '');
UPDATE tours SET image_url = 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1200&q=80&auto=format&fit=crop'
  WHERE slug = 'lake-ring' AND (image_url IS NULL OR image_url = '');
UPDATE tours SET image_url = 'https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=1200&q=80&auto=format&fit=crop'
  WHERE slug = 'yurt-stay' AND (image_url IS NULL OR image_url = '');
UPDATE tours SET image_url = 'https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?w=1200&q=80&auto=format&fit=crop'
  WHERE slug = 'sulaiman' AND (image_url IS NULL OR image_url = '');

CREATE TABLE IF NOT EXISTS site_greeting (
  id SMALLINT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  kicker VARCHAR(500) NOT NULL,
  title VARCHAR(500) NOT NULL,
  paragraphs TEXT[] NOT NULL,
  signature VARCHAR(500) NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO site_greeting (id, kicker, title, paragraphs, signature)
VALUES (
  1,
  'Kyrg Exp',
  'Кыргызстан',
  ARRAY[
    $gx$Индивидуальные маршруты: озёра, перевалы, юрты и города — соберём поездку под ваши даты без лишней суеты.$gx$
  ]::text[],
  'Команда Kyrg Exp'
)
ON CONFLICT (id) DO NOTHING;

CREATE TABLE IF NOT EXISTS hero_carousel_slides (
  id SERIAL PRIMARY KEY,
  sort_order INT NOT NULL DEFAULT 0,
  image_url TEXT NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_hero_carousel_sort ON hero_carousel_slides(sort_order);

INSERT INTO hero_carousel_slides (sort_order, image_url)
SELECT * FROM unnest(
  ARRAY[0, 1, 2, 3, 4, 5]::int[],
  ARRAY[
    'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=1600&q=82&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1439066615861-d1af74d74000?w=1600&q=82&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=1600&q=82&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1519681393784-d120267936ba?w=1600&q=82&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1551632811-561732d1e306?w=1600&q=82&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?w=1600&q=82&auto=format&fit=crop'
  ]::text[]
) AS t(sort_order, image_url)
WHERE NOT EXISTS (SELECT 1 FROM hero_carousel_slides LIMIT 1);

CREATE TABLE IF NOT EXISTS news_posts (
  id SERIAL PRIMARY KEY,
  slug VARCHAR(120) UNIQUE NOT NULL,
  title_ru VARCHAR(280) NOT NULL,
  summary_ru TEXT NOT NULL,
  body_ru TEXT NOT NULL,
  image_url TEXT,
  published_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_news_posts_published ON news_posts (published_at DESC);

INSERT INTO news_posts (slug, title_ru, summary_ru, body_ru, image_url, published_at)
VALUES
  (
    'season-2026-mountains',
    'Сезон 2026: что учесть в горах',
    'Перевалы и высокогорные дороги открываются неравномерно — рассказываем, как планировать выезды весной и летом.',
    'Снежные заносы и сезонные ограничения на отдельных участках — обычная картина для Кыргызстана. Мы обновляем маршруты по мере открытия трасс и держим связь с местными водителями. Если даты поездки гибкие, заложите запасной день на перелёт через перевал или альтернативный путь через долину. Для гостей с ограниченным временем предложим варианты ниже по высоте — с тем же качеством видов.',
    'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1200&q=80&auto=format&fit=crop',
    NOW() - INTERVAL '3 days'
  ),
  (
    'ethno-yurt-season',
    'Этнотуры и юрты: бронирование заранее',
    'Летом спрос на ночёвки в юрточных лагерях растёт — делимся практикой, как забронировать места без сюрпризов.',
    'Юрточные хозяйства принимают ограниченное число гостей, особенно у Сон-Куля и на джайлоо. Рекомендуем фиксировать ночёвки хотя бы за несколько недель до поездки в пик сезона. Мы помогаем согласовать трансфер, питание и простые бытовые детали — от спальных мешков до расписания конных прогулок. Так вы приезжаете отдыхать, а не решать организационные вопросы на месте.',
    'https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=1200&q=80&auto=format&fit=crop',
    NOW() - INTERVAL '8 days'
  ),
  (
    'photo-routes-sunrise',
    'Новые фото-маршруты: рассветы и «золотой час»',
    'Добавили точки съёмки с мягким светом и спокойным темпом — для любителей пейзажной съёмки и неспешных выездов.',
    'Ранние подъёмы не всем даются легко, зато свет в горах того стоит. Новые полудневные и однодневные маршруты рассчитаны на небольшие группы: есть время на штатив, смену объектива и обсуждение кадра с гидом. Мы не обещаем «инстаграм в любую погоду», но честно подскажем, где с высокой вероятностью получить выразительное небо и чистую композицию.',
    'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=1200&q=80&auto=format&fit=crop',
    NOW() - INTERVAL '14 days'
  ),
  (
    'bishkek-day-trips',
    'Из Бишкека на день: обновлённые выезды',
    'Короткие маршруты без ночёвок — Ала-Арча, конные прогулки и обзорные точки с новыми окнами по времени.',
    'Для тех, кто останавливается в столице и хочет «вдохнуть горы» без многодневного тура, мы уточнили расписание выездов и точки сбора. Варианты подходят для разного уровня подготовки: от спокойной прогулки до более активного дня с набором высоты. Свяжитесь с нами — подберём день и темп под вашу группу.',
    'https://images.unsplash.com/photo-1477959859947-9bebf12ca960?w=1200&q=80&auto=format&fit=crop',
    NOW() - INTERVAL '21 days'
  )
ON CONFLICT (slug) DO NOTHING;
`;

/** Дозаполнение для БД, созданных до появления доп. видов (мозаика на главной). */
async function ensureSixDestinationTypes(client) {
  await client.query(
    `INSERT INTO destinations (slug, name_ru, short_text) VALUES
      ('trekking', 'Горные треккинги', 'Однодневные и многодневные походы: гребни, перевалы и альпийские пастбища.'),
      ('culture', 'Этно и культура', 'Юрты, национальная кухня, ремёсла и встречи с хозяевами долин.'),
      ('photo', 'Фото и рассветы', 'Рассветы и золотой час в горах, ночное небо и спокойные кадры с гидом.')
    ON CONFLICT (slug) DO NOTHING`
  );
  await client.query(
    `UPDATE destinations SET cover_image_url = $2 WHERE slug = $1`,
    [
      "trekking",
      "https://images.unsplash.com/photo-1551632811-561732d1e306?w=1200&q=80&auto=format&fit=crop",
    ]
  );
  await client.query(
    `UPDATE destinations SET cover_image_url = $2 WHERE slug = $1`,
    [
      "culture",
      "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1200&q=80&auto=format&fit=crop",
    ]
  );
  await client.query(
    `UPDATE destinations SET cover_image_url = $2 WHERE slug = $1`,
    [
      "photo",
      "https://images.unsplash.com/photo-1519681393784-d120267936ba?w=1200&q=80&auto=format&fit=crop",
    ]
  );

  await client.query(
    `INSERT INTO tours (destination_id, slug, title_ru, description_ru, duration_days, price_from, highlight)
     SELECT d.id, v.slug, v.title, v.descr, v.days, v.price, v.hl
     FROM destinations d
     JOIN (VALUES
       ('trekking', 'ridge-day', 'Горная однодневка с панорамой', 'Спокойный треккинг с гидом: тропа, обед-снэк, виды на хребты. Подходит для начинающих.', 1, 110, FALSE),
       ('culture', 'yurt-evening', 'Вечер в этно-юрте', 'Чай, баурсаки, музыка комуза и рассказы о кочевом быте у Иссык-Куля.', 1, 95, FALSE),
       ('photo', 'golden-hour', 'Золотой час в горах', 'Ранний выезд на смотровую, мягкий свет и время на кадры без спешки. Подскажем выдержку и кадрирование.', 1, 125, FALSE)
     ) AS v(dest_slug, slug, title, descr, days, price, hl)
       ON d.slug = v.dest_slug
     ON CONFLICT (slug) DO NOTHING`
  );
  await client.query(
    `UPDATE tours SET image_url = $2
     WHERE slug = $1 AND (image_url IS NULL OR image_url = '')`,
    [
      "ridge-day",
      "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=1200&q=80&auto=format&fit=crop",
    ]
  );
  await client.query(
    `UPDATE tours SET image_url = $2
     WHERE slug = $1 AND (image_url IS NULL OR image_url = '')`,
    [
      "yurt-evening",
      "https://images.unsplash.com/photo-1526304760382-3591de3a3855?w=1200&q=80&auto=format&fit=crop",
    ]
  );
  await client.query(
    `UPDATE tours SET image_url = $2
     WHERE slug = $1 AND (image_url IS NULL OR image_url = '')`,
    [
      "golden-hour",
      "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=1200&q=80&auto=format&fit=crop",
    ]
  );
}

/** Новости: таблица могла отсутствовать в старых БД — сиды идемпотентны. */
async function ensureNewsPosts(client) {
  await client.query(`
    CREATE TABLE IF NOT EXISTS news_posts (
      id SERIAL PRIMARY KEY,
      slug VARCHAR(120) UNIQUE NOT NULL,
      title_ru VARCHAR(280) NOT NULL,
      summary_ru TEXT NOT NULL,
      body_ru TEXT NOT NULL,
      image_url TEXT,
      published_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE INDEX IF NOT EXISTS idx_news_posts_published ON news_posts (published_at DESC);
  `);
  await client.query(
    `INSERT INTO news_posts (slug, title_ru, summary_ru, body_ru, image_url, published_at)
     VALUES
       (
         'season-2026-mountains',
         'Сезон 2026: что учесть в горах',
         'Перевалы и высокогорные дороги открываются неравномерно — рассказываем, как планировать выезды весной и летом.',
         'Снежные заносы и сезонные ограничения на отдельных участках — обычная картина для Кыргызстана. Мы обновляем маршруты по мере открытия трасс и держим связь с местными водителями. Если даты поездки гибкие, заложите запасной день на перелёт через перевал или альтернативный путь через долину. Для гостей с ограниченным временем предложим варианты ниже по высоте — с тем же качеством видов.',
         'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1200&q=80&auto=format&fit=crop',
         NOW() - INTERVAL '3 days'
       ),
       (
         'ethno-yurt-season',
         'Этнотуры и юрты: бронирование заранее',
         'Летом спрос на ночёвки в юрточных лагерях растёт — делимся практикой, как забронировать места без сюрпризов.',
         'Юрточные хозяйства принимают ограниченное число гостей, особенно у Сон-Куля и на джайлоо. Рекомендуем фиксировать ночёвки хотя бы за несколько недель до поездки в пик сезона. Мы помогаем согласовать трансфер, питание и простые бытовые детали — от спальных мешков до расписания конных прогулок. Так вы приезжаете отдыхать, а не решать организационные вопросы на месте.',
         'https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=1200&q=80&auto=format&fit=crop',
         NOW() - INTERVAL '8 days'
       ),
       (
         'photo-routes-sunrise',
         'Новые фото-маршруты: рассветы и «золотой час»',
         'Добавили точки съёмки с мягким светом и спокойным темпом — для любителей пейзажной съёмки и неспешных выездов.',
         'Ранние подъёмы не всем даются легко, зато свет в горах того стоит. Новые полудневные и однодневные маршруты рассчитаны на небольшие группы: есть время на штатив, смену объектива и обсуждение кадра с гидом. Мы не обещаем «инстаграм в любую погоду», но честно подскажем, где с высокой вероятностью получить выразительное небо и чистую композицию.',
         'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=1200&q=80&auto=format&fit=crop',
         NOW() - INTERVAL '14 days'
       ),
       (
         'bishkek-day-trips',
         'Из Бишкека на день: обновлённые выезды',
         'Короткие маршруты без ночёвок — Ала-Арча, конные прогулки и обзорные точки с новыми окнами по времени.',
         'Для тех, кто останавливается в столице и хочет «вдохнуть горы» без многодневного тура, мы уточнили расписание выездов и точки сбора. Варианты подходят для разного уровня подготовки: от спокойной прогулки до более активного дня с набором высоты. Свяжитесь с нами — подберём день и темп под вашу группу.',
         'https://images.unsplash.com/photo-1477959859947-9bebf12ca960?w=1200&q=80&auto=format&fit=crop',
         NOW() - INTERVAL '21 days'
       )
     ON CONFLICT (slug) DO NOTHING`
  );
}

async function main() {
  const client = await pool.connect();
  try {
    await client.query(sql);
    await ensureSixDestinationTypes(client);
    await ensureNewsPosts(client);
    console.log("Database schema ready and seed data applied (idempotent).");
  } finally {
    client.release();
    await pool.end();
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
