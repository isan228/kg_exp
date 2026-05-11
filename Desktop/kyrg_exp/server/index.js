import "dotenv/config";
import cors from "cors";
import express from "express";
import session from "express-session";
import adminRouter from "./adminRouter.js";
import { validateAdminCredentials } from "./auth.js";
import { pool } from "./db.js";
import { isUndefinedTable, queryMetaLastUpdated } from "./pgCompat.js";
import { uploadsRoot } from "./upload.js";

const app = express();
const PORT = Number(process.env.PORT) || 4000;

const corsOrigins = ["http://localhost:5173", "http://127.0.0.1:5173"];

app.use(
  cors({
    origin: corsOrigins,
    credentials: true,
  })
);

app.use(
  session({
    name: "kyrg.sid",
    secret: process.env.SESSION_SECRET || "kyrg-dev-session-change-me",
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      maxAge: 7 * 24 * 60 * 60 * 1000,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
    },
  })
);

app.use(express.json());

app.use("/uploads", express.static(uploadsRoot));

app.post("/api/auth/login", (req, res) => {
  const username = req.body?.username;
  const password = req.body?.password;
  if (!validateAdminCredentials(username, password)) {
    res.status(401).json({ error: "invalid_credentials" });
    return;
  }
  req.session.adminUser = { username };
  res.json({ ok: true, user: { username } });
});

app.post("/api/auth/logout", (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      res.status(500).json({ error: "logout_failed" });
      return;
    }
    res.clearCookie("kyrg.sid", { path: "/" });
    res.json({ ok: true });
  });
});

app.get("/api/auth/me", (req, res) => {
  if (!req.session?.adminUser) {
    res.status(401).json({ error: "unauthorized" });
    return;
  }
  res.json({ user: req.session.adminUser });
});

app.use("/api/admin", adminRouter);

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, service: "kyrg-exp-api" });
});

/** Время последнего изменения данных — для синхронизации клиента */
app.get("/api/meta/updated", async (_req, res) => {
  try {
    const { rows } = await queryMetaLastUpdated(pool);
    res.json({ lastUpdated: rows[0]?.last_updated ?? null });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "db_error" });
  }
});

app.get("/api/home-content", async (_req, res) => {
  try {
    const [g, slides] = await Promise.all([
      pool.query(
        `SELECT kicker, title, paragraphs, signature, updated_at AS "updatedAt"
         FROM site_greeting WHERE id = 1`
      ),
      pool.query(
        `SELECT id, sort_order AS "sortOrder", image_url AS "imageUrl", updated_at AS "updatedAt"
         FROM hero_carousel_slides ORDER BY sort_order ASC, id ASC`
      ),
    ]);
    const row = g.rows[0];
    if (!row) {
      res.status(503).json({ error: "home_content_not_seeded" });
      return;
    }
    res.json({
      greeting: {
        kicker: row.kicker,
        title: row.title,
        paragraphs: row.paragraphs,
        signature: row.signature,
      },
      carouselSlides: slides.rows,
      updatedAt: row.updatedAt,
    });
  } catch (e) {
    if (isUndefinedTable(e)) {
      res.status(503).json({ error: "home_content_not_seeded" });
      return;
    }
    console.error(e);
    res.status(500).json({ error: "db_error" });
  }
});

app.get("/api/destinations", async (_req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT id, slug, name_ru AS "nameRu", short_text AS "shortText",
              cover_image_url AS "coverImageUrl",
              updated_at AS "updatedAt"
       FROM destinations ORDER BY id`
    );
    res.json(rows);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "db_error" });
  }
});

/** Один вид тура и все туры, привязанные к нему */
app.get("/api/destinations/:slug", async (req, res) => {
  try {
    const slug = String(req.params.slug || "").trim();
    if (!slug) {
      res.status(400).json({ error: "validation" });
      return;
    }
    const { rows: destRows } = await pool.query(
      `SELECT id, slug, name_ru AS "nameRu", short_text AS "shortText",
              cover_image_url AS "coverImageUrl",
              updated_at AS "updatedAt"
       FROM destinations WHERE slug = $1`,
      [slug]
    );
    if (!destRows.length) {
      res.status(404).json({ error: "not_found" });
      return;
    }
    const destination = destRows[0];
    const { rows: tours } = await pool.query(
      `
      SELECT
        t.id,
        t.slug,
        t.title_ru AS "titleRu",
        t.description_ru AS "descriptionRu",
        t.duration_days AS "durationDays",
        t.price_from AS "priceFrom",
        t.currency,
        t.highlight,
        t.image_url AS "imageUrl",
        t.updated_at AS "updatedAt",
        d.slug AS "destinationSlug",
        d.name_ru AS "destinationName"
      FROM tours t
      LEFT JOIN destinations d ON d.id = t.destination_id
      WHERE t.destination_id = $1
      ORDER BY t.highlight DESC, t.id
    `,
      [destination.id]
    );
    res.json({ destination, tours });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "db_error" });
  }
});

app.get("/api/tours", async (_req, res) => {
  try {
    const { rows } = await pool.query(`
      SELECT
        t.id,
        t.slug,
        t.title_ru AS "titleRu",
        t.description_ru AS "descriptionRu",
        t.duration_days AS "durationDays",
        t.price_from AS "priceFrom",
        t.currency,
        t.highlight,
        t.image_url AS "imageUrl",
        t.updated_at AS "updatedAt",
        d.slug AS "destinationSlug",
        d.name_ru AS "destinationName"
      FROM tours t
      LEFT JOIN destinations d ON d.id = t.destination_id
      ORDER BY t.highlight DESC, t.id
    `);
    res.json(rows);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "db_error" });
  }
});

app.get("/api/tours/:slug", async (req, res) => {
  try {
    const { rows } = await pool.query(
      `
      SELECT
        t.id,
        t.slug,
        t.title_ru AS "titleRu",
        t.description_ru AS "descriptionRu",
        t.duration_days AS "durationDays",
        t.price_from AS "priceFrom",
        t.currency,
        t.highlight,
        t.image_url AS "imageUrl",
        t.updated_at AS "updatedAt",
        d.slug AS "destinationSlug",
        d.name_ru AS "destinationName"
      FROM tours t
      LEFT JOIN destinations d ON d.id = t.destination_id
      WHERE t.slug = $1
      LIMIT 1
    `,
      [req.params.slug]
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

app.get("/api/news", async (req, res) => {
  const raw = Number.parseInt(String(req.query.limit ?? "10"), 10);
  const limit = Number.isFinite(raw) ? Math.min(Math.max(raw, 1), 50) : 10;
  try {
    const { rows } = await pool.query(
      `SELECT id, slug, title_ru AS "titleRu", summary_ru AS "summaryRu",
              image_url AS "imageUrl",
              published_at AS "publishedAt", updated_at AS "updatedAt"
       FROM news_posts
       ORDER BY published_at DESC, id DESC
       LIMIT $1`,
      [limit]
    );
    res.json(rows);
  } catch (e) {
    if (isUndefinedTable(e)) {
      res.json([]);
      return;
    }
    console.error(e);
    res.status(500).json({ error: "db_error" });
  }
});

app.get("/api/news/:slug", async (req, res) => {
  const slug = String(req.params.slug || "").trim();
  if (!slug) {
    res.status(400).json({ error: "validation" });
    return;
  }
  try {
    const { rows } = await pool.query(
      `SELECT id, slug, title_ru AS "titleRu", summary_ru AS "summaryRu",
              body_ru AS "bodyRu",
              image_url AS "imageUrl",
              published_at AS "publishedAt", updated_at AS "updatedAt"
       FROM news_posts WHERE slug = $1`,
      [slug]
    );
    if (!rows.length) {
      res.status(404).json({ error: "not_found" });
      return;
    }
    res.json(rows[0]);
  } catch (e) {
    if (isUndefinedTable(e)) {
      res.status(404).json({ error: "not_found" });
      return;
    }
    console.error(e);
    res.status(500).json({ error: "db_error" });
  }
});

app.listen(PORT, () => {
  console.log(`API http://localhost:${PORT}`);
});
