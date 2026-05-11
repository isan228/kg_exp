import { Router } from "express";
import multer from "multer";
import { requireAdminSession } from "./auth.js";
import { pool } from "./db.js";
import { isUndefinedTable, queryMetaLastUpdated } from "./pgCompat.js";
import { uploadImage } from "./upload.js";

const router = Router();
router.use(requireAdminSession);

function mapDestination(row) {
  return {
    id: row.id,
    slug: row.slug,
    nameRu: row.name_ru,
    shortText: row.short_text,
    coverImageUrl: row.cover_image_url,
    updatedAt: row.updated_at,
  };
}

function mapTour(row) {
  return {
    id: row.id,
    slug: row.slug,
    titleRu: row.title_ru,
    descriptionRu: row.description_ru,
    durationDays: row.duration_days,
    priceFrom: row.price_from,
    currency: row.currency,
    highlight: row.highlight,
    imageUrl: row.image_url,
    destinationId: row.destination_id,
    updatedAt: row.updated_at,
    destinationSlug: row.destination_slug,
    destinationName: row.destination_name,
  };
}

router.get("/summary", async (_req, res) => {
  try {
    const [tours, dest, meta] = await Promise.all([
      pool.query("SELECT COUNT(*)::int AS n FROM tours"),
      pool.query("SELECT COUNT(*)::int AS n FROM destinations"),
      queryMetaLastUpdated(pool),
    ]);
    res.json({
      toursCount: tours.rows[0]?.n ?? 0,
      destinationsCount: dest.rows[0]?.n ?? 0,
      lastUpdated: meta.rows[0]?.last_updated ?? null,
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "db_error" });
  }
});

router.get("/destinations", async (_req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT id, slug, name_ru, short_text, cover_image_url, updated_at
       FROM destinations ORDER BY id`
    );
    res.json(rows.map(mapDestination));
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "db_error" });
  }
});

router.post("/destinations", async (req, res) => {
  const { slug, nameRu, shortText, coverImageUrl } = req.body || {};
  if (!slug || !nameRu || !shortText) {
    res.status(400).json({ error: "validation", message: "slug, nameRu, shortText обязательны" });
    return;
  }
  try {
    const { rows } = await pool.query(
      `INSERT INTO destinations (slug, name_ru, short_text, cover_image_url, updated_at)
       VALUES ($1, $2, $3, $4, NOW())
       RETURNING id, slug, name_ru, short_text, cover_image_url, updated_at`,
      [String(slug).trim(), String(nameRu).trim(), String(shortText).trim(), coverImageUrl?.trim() || null]
    );
    res.status(201).json(mapDestination(rows[0]));
  } catch (e) {
    if (e.code === "23505") {
      res.status(409).json({ error: "slug_exists" });
      return;
    }
    console.error(e);
    res.status(500).json({ error: "db_error" });
  }
});

router.put("/destinations/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) {
    res.status(400).json({ error: "invalid_id" });
    return;
  }
  const { slug, nameRu, shortText, coverImageUrl } = req.body || {};
  if (!slug || !nameRu || !shortText) {
    res.status(400).json({ error: "validation", message: "slug, nameRu, shortText обязательны" });
    return;
  }
  try {
    const { rows } = await pool.query(
      `UPDATE destinations SET
         slug = $1,
         name_ru = $2,
         short_text = $3,
         cover_image_url = $4,
         updated_at = NOW()
       WHERE id = $5
       RETURNING id, slug, name_ru, short_text, cover_image_url, updated_at`,
      [String(slug).trim(), String(nameRu).trim(), String(shortText).trim(), coverImageUrl?.trim() || null, id]
    );
    if (!rows.length) {
      res.status(404).json({ error: "not_found" });
      return;
    }
    res.json(mapDestination(rows[0]));
  } catch (e) {
    if (e.code === "23505") {
      res.status(409).json({ error: "slug_exists" });
      return;
    }
    console.error(e);
    res.status(500).json({ error: "db_error" });
  }
});

router.delete("/destinations/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) {
    res.status(400).json({ error: "invalid_id" });
    return;
  }
  try {
    const { rowCount } = await pool.query(`DELETE FROM destinations WHERE id = $1`, [id]);
    if (!rowCount) {
      res.status(404).json({ error: "not_found" });
      return;
    }
    res.json({ ok: true });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "db_error" });
  }
});

router.get("/tours", async (_req, res) => {
  try {
    const { rows } = await pool.query(`
      SELECT
        t.id,
        t.slug,
        t.title_ru,
        t.description_ru,
        t.duration_days,
        t.price_from,
        t.currency,
        t.highlight,
        t.image_url,
        t.destination_id,
        t.updated_at,
        d.slug AS destination_slug,
        d.name_ru AS destination_name
      FROM tours t
      LEFT JOIN destinations d ON d.id = t.destination_id
      ORDER BY t.highlight DESC, t.id
    `);
    res.json(rows.map(mapTour));
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "db_error" });
  }
});

router.post("/tours", async (req, res) => {
  const b = req.body || {};
  const slug = b.slug?.trim();
  const titleRu = b.titleRu?.trim();
  const descriptionRu = b.descriptionRu?.trim();
  const durationDays = Number(b.durationDays);
  const priceFrom = Number(b.priceFrom);
  const currency = (b.currency || "USD").trim().slice(0, 8) || "USD";
  const highlight = Boolean(b.highlight);
  const imageUrl = b.imageUrl?.trim() || null;
  let destinationId = b.destinationId;
  if (destinationId === "" || destinationId === undefined) destinationId = null;
  else destinationId = Number(destinationId);

  if (!slug || !titleRu || !descriptionRu) {
    res.status(400).json({ error: "validation", message: "slug, titleRu, descriptionRu обязательны" });
    return;
  }
  if (!Number.isInteger(durationDays) || durationDays < 1) {
    res.status(400).json({ error: "validation", message: "durationDays — целое ≥ 1" });
    return;
  }
  if (!Number.isFinite(priceFrom) || priceFrom < 0) {
    res.status(400).json({ error: "validation", message: "priceFrom — число ≥ 0" });
    return;
  }
  if (destinationId !== null && (!Number.isInteger(destinationId) || destinationId < 1)) {
    res.status(400).json({ error: "validation", message: "destinationId неверный" });
    return;
  }

  try {
    const { rows } = await pool.query(
      `INSERT INTO tours (
         destination_id, slug, title_ru, description_ru,
         duration_days, price_from, currency, highlight, image_url, updated_at
       ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, NOW())
       RETURNING id, slug, title_ru, description_ru, duration_days, price_from,
                 currency, highlight, image_url, destination_id, updated_at`,
      [destinationId, slug, titleRu, descriptionRu, durationDays, Math.round(priceFrom), currency, highlight, imageUrl]
    );
    const row = rows[0];
    const dest = destinationId
      ? await pool.query(`SELECT slug, name_ru FROM destinations WHERE id = $1`, [destinationId])
      : { rows: [{ slug: null, name_ru: null }] };
    res.status(201).json(
      mapTour({
        ...row,
        destination_slug: dest.rows[0]?.slug,
        destination_name: dest.rows[0]?.name_ru,
      })
    );
  } catch (e) {
    if (e.code === "23505") {
      res.status(409).json({ error: "slug_exists" });
      return;
    }
    if (e.code === "23503") {
      res.status(400).json({ error: "invalid_destination" });
      return;
    }
    console.error(e);
    res.status(500).json({ error: "db_error" });
  }
});

router.put("/tours/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) {
    res.status(400).json({ error: "invalid_id" });
    return;
  }
  const b = req.body || {};
  const slug = b.slug?.trim();
  const titleRu = b.titleRu?.trim();
  const descriptionRu = b.descriptionRu?.trim();
  const durationDays = Number(b.durationDays);
  const priceFrom = Number(b.priceFrom);
  const currency = (b.currency || "USD").trim().slice(0, 8) || "USD";
  const highlight = Boolean(b.highlight);
  const imageUrl = b.imageUrl?.trim() || null;
  let destinationId = b.destinationId;
  if (destinationId === "" || destinationId === undefined) destinationId = null;
  else destinationId = Number(destinationId);

  if (!slug || !titleRu || !descriptionRu) {
    res.status(400).json({ error: "validation", message: "slug, titleRu, descriptionRu обязательны" });
    return;
  }
  if (!Number.isInteger(durationDays) || durationDays < 1) {
    res.status(400).json({ error: "validation", message: "durationDays — целое ≥ 1" });
    return;
  }
  if (!Number.isFinite(priceFrom) || priceFrom < 0) {
    res.status(400).json({ error: "validation", message: "priceFrom — число ≥ 0" });
    return;
  }
  if (destinationId !== null && (!Number.isInteger(destinationId) || destinationId < 1)) {
    res.status(400).json({ error: "validation", message: "destinationId неверный" });
    return;
  }

  try {
    const { rows } = await pool.query(
      `UPDATE tours SET
         destination_id = $1,
         slug = $2,
         title_ru = $3,
         description_ru = $4,
         duration_days = $5,
         price_from = $6,
         currency = $7,
         highlight = $8,
         image_url = $9,
         updated_at = NOW()
       WHERE id = $10
       RETURNING id, slug, title_ru, description_ru, duration_days, price_from,
                 currency, highlight, image_url, destination_id, updated_at`,
      [destinationId, slug, titleRu, descriptionRu, durationDays, Math.round(priceFrom), currency, highlight, imageUrl, id]
    );
    if (!rows.length) {
      res.status(404).json({ error: "not_found" });
      return;
    }
    const row = rows[0];
    const dest = row.destination_id
      ? await pool.query(`SELECT slug, name_ru FROM destinations WHERE id = $1`, [row.destination_id])
      : { rows: [{ slug: null, name_ru: null }] };
    res.json(
      mapTour({
        ...row,
        destination_slug: dest.rows[0]?.slug,
        destination_name: dest.rows[0]?.name_ru,
      })
    );
  } catch (e) {
    if (e.code === "23505") {
      res.status(409).json({ error: "slug_exists" });
      return;
    }
    if (e.code === "23503") {
      res.status(400).json({ error: "invalid_destination" });
      return;
    }
    console.error(e);
    res.status(500).json({ error: "db_error" });
  }
});

router.delete("/tours/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) {
    res.status(400).json({ error: "invalid_id" });
    return;
  }
  try {
    const { rowCount } = await pool.query(`DELETE FROM tours WHERE id = $1`, [id]);
    if (!rowCount) {
      res.status(404).json({ error: "not_found" });
      return;
    }
    res.json({ ok: true });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "db_error" });
  }
});

router.get("/site/home", async (_req, res) => {
  try {
    const [g, slides] = await Promise.all([
      pool.query(
        `SELECT kicker, title, paragraphs, signature, updated_at FROM site_greeting WHERE id = 1`
      ),
      pool.query(
        `SELECT id, sort_order, image_url, updated_at FROM hero_carousel_slides ORDER BY sort_order ASC, id ASC`
      ),
    ]);
    if (!g.rows[0]) {
      res.status(404).json({ error: "no_greeting" });
      return;
    }
    const row = g.rows[0];
    res.json({
      greeting: {
        kicker: row.kicker,
        title: row.title,
        paragraphs: row.paragraphs,
        signature: row.signature,
      },
      carouselSlides: slides.rows.map((r) => ({
        id: r.id,
        sortOrder: r.sort_order,
        imageUrl: r.image_url,
        updatedAt: r.updated_at,
      })),
    });
  } catch (e) {
    if (isUndefinedTable(e)) {
      res.status(503).json({
        error: "schema_migration_required",
        message: "Выполните в корне проекта: npm run db:init",
      });
      return;
    }
    console.error(e);
    res.status(500).json({ error: "db_error" });
  }
});

router.put("/site/greeting", async (req, res) => {
  const { kicker, title, paragraphs, signature } = req.body || {};
  if (!kicker || !title || !signature || !Array.isArray(paragraphs)) {
    res.status(400).json({
      error: "validation",
      message: "Нужны kicker, title, signature и paragraphs (массив строк)",
    });
    return;
  }
  const clean = paragraphs.map((p) => String(p).trim()).filter(Boolean);
  if (!clean.length) {
    res.status(400).json({ error: "validation", message: "Минимум один абзац" });
    return;
  }
  try {
    const { rows } = await pool.query(
      `INSERT INTO site_greeting (id, kicker, title, paragraphs, signature, updated_at)
       VALUES (1, $1, $2, $3::text[], $4, NOW())
       ON CONFLICT (id) DO UPDATE SET
         kicker = EXCLUDED.kicker,
         title = EXCLUDED.title,
         paragraphs = EXCLUDED.paragraphs,
         signature = EXCLUDED.signature,
         updated_at = NOW()
       RETURNING kicker, title, paragraphs, signature`,
      [String(kicker).trim(), String(title).trim(), clean, String(signature).trim()]
    );
    const r = rows[0];
    res.json({
      greeting: {
        kicker: r.kicker,
        title: r.title,
        paragraphs: r.paragraphs,
        signature: r.signature,
      },
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "db_error" });
  }
});

router.post("/site/carousel", async (req, res) => {
  const imageUrl = req.body?.imageUrl?.trim();
  if (!imageUrl) {
    res.status(400).json({ error: "validation", message: "imageUrl обязателен" });
    return;
  }
  try {
    const maxSo = await pool.query(
      `SELECT COALESCE(MAX(sort_order), -1) + 1 AS n FROM hero_carousel_slides`
    );
    const next = maxSo.rows[0]?.n ?? 0;
    const so =
      req.body.sortOrder != null && req.body.sortOrder !== ""
        ? Number(req.body.sortOrder)
        : next;
    const { rows } = await pool.query(
      `INSERT INTO hero_carousel_slides (sort_order, image_url, updated_at)
       VALUES ($1, $2, NOW())
       RETURNING id, sort_order AS "sortOrder", image_url AS "imageUrl", updated_at AS "updatedAt"`,
      [so, imageUrl]
    );
    res.status(201).json(rows[0]);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "db_error" });
  }
});

router.put("/site/carousel/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) {
    res.status(400).json({ error: "invalid_id" });
    return;
  }
  const { imageUrl, sortOrder } = req.body || {};
  const updates = [];
  const vals = [];
  let n = 1;
  if (imageUrl != null && imageUrl !== "") {
    updates.push(`image_url = $${n++}`);
    vals.push(String(imageUrl).trim());
  }
  if (sortOrder != null && sortOrder !== "") {
    updates.push(`sort_order = $${n++}`);
    vals.push(Number(sortOrder));
  }
  if (!updates.length) {
    res.status(400).json({ error: "validation", message: "Передайте imageUrl и/или sortOrder" });
    return;
  }
  updates.push("updated_at = NOW()");
  vals.push(id);
  try {
    const { rows } = await pool.query(
      `UPDATE hero_carousel_slides SET ${updates.join(", ")} WHERE id = $${n}
       RETURNING id, sort_order AS "sortOrder", image_url AS "imageUrl", updated_at AS "updatedAt"`,
      vals
    );
    if (!rows.length) {
      res.status(404).json({ error: "not_found" });
      return;
    }
    res.json(rows[0]);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "db_error" });
  }
});

router.delete("/site/carousel/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) {
    res.status(400).json({ error: "invalid_id" });
    return;
  }
  try {
    const { rowCount } = await pool.query(`DELETE FROM hero_carousel_slides WHERE id = $1`, [id]);
    if (!rowCount) {
      res.status(404).json({ error: "not_found" });
      return;
    }
    res.json({ ok: true });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "db_error" });
  }
});

router.put("/site/carousel/reorder", async (req, res) => {
  const ids = req.body?.orderedIds;
  if (!Array.isArray(ids) || !ids.length) {
    res.status(400).json({ error: "validation", message: "orderedIds — массив id по порядку" });
    return;
  }
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    for (let i = 0; i < ids.length; i++) {
      const raw = Number(ids[i]);
      if (!Number.isInteger(raw)) {
        throw new Error("invalid");
      }
      await client.query(
        `UPDATE hero_carousel_slides SET sort_order = $1, updated_at = NOW() WHERE id = $2`,
        [i, raw]
      );
    }
    await client.query("COMMIT");
    const { rows } = await pool.query(
      `SELECT id, sort_order AS "sortOrder", image_url AS "imageUrl", updated_at AS "updatedAt"
       FROM hero_carousel_slides ORDER BY sort_order ASC, id ASC`
    );
    res.json({ carouselSlides: rows });
  } catch (e) {
    await client.query("ROLLBACK");
    console.error(e);
    res.status(500).json({ error: "db_error" });
  } finally {
    client.release();
  }
});

router.post("/upload", (req, res) => {
  uploadImage.single("file")(req, res, (err) => {
    if (err) {
      if (err instanceof multer.MulterError && err.code === "LIMIT_FILE_SIZE") {
        res.status(400).json({ error: "file_too_large" });
        return;
      }
      if (err.message === "invalid_type") {
        res.status(400).json({ error: "invalid_type" });
        return;
      }
      res.status(400).json({ error: "upload_failed" });
      return;
    }
    if (!req.file) {
      res.status(400).json({ error: "no_file" });
      return;
    }
    res.json({ url: `/uploads/${req.file.filename}` });
  });
});

export default router;
