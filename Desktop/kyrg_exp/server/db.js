import pg from "pg";

const { Pool } = pg;

const connectionString =
  process.env.DATABASE_URL ||
  "postgresql://postgres:postgres@localhost:5432/kyrg_travel";

export const pool = new Pool({
  connectionString,
  max: 10,
});

pool.on("error", (err) => {
  console.error("Unexpected PG client error", err);
});
