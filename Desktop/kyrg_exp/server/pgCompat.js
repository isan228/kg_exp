/** PostgreSQL: undefined_table */
export const PG_UNDEFINED_TABLE = "42P01";

const META_LAST_UPDATED_FULL = `
  SELECT GREATEST(
    COALESCE((SELECT MAX(updated_at) FROM tours), 'epoch'::timestamptz),
    COALESCE((SELECT MAX(updated_at) FROM destinations), 'epoch'::timestamptz),
    COALESCE((SELECT MAX(updated_at) FROM site_greeting WHERE id = 1), 'epoch'::timestamptz),
    COALESCE((SELECT MAX(updated_at) FROM hero_carousel_slides), 'epoch'::timestamptz),
    COALESCE((SELECT MAX(updated_at) FROM news_posts), 'epoch'::timestamptz)
  ) AS last_updated`;

const META_LAST_UPDATED_LEGACY = `
  SELECT GREATEST(
    COALESCE((SELECT MAX(updated_at) FROM tours), 'epoch'::timestamptz),
    COALESCE((SELECT MAX(updated_at) FROM destinations), 'epoch'::timestamptz)
  ) AS last_updated`;

/**
 * Последнее обновление каталога + (если есть таблицы) контента главной.
 * Без site_greeting / hero_carousel_slides откатывается на запрос только по турам и видам туров (destinations).
 */
export async function queryMetaLastUpdated(pool) {
  try {
    return await pool.query(META_LAST_UPDATED_FULL);
  } catch (e) {
    if (e.code === PG_UNDEFINED_TABLE) {
      return pool.query(META_LAST_UPDATED_LEGACY);
    }
    throw e;
  }
}

export function isUndefinedTable(err) {
  return err && err.code === PG_UNDEFINED_TABLE;
}
