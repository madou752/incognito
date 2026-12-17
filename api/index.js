const { createHash, randomBytes } = require("node:crypto");
const express = require("express");
const { Pool } = require("pg");

const db = new Pool();
const app = express();
const PORT = 3000;

db.on("error", console.error);
app.use(express.json());

function hash(token) {
  return createHash("sha256").update(token).digest("hex");
}

app.get("/health", async (req, res) => {
  try {
    await db.query("SELECT 1");
    res.json({ status: "ok" });
  } catch {
    res.status(503).json({ message: "Base de données injoignable." });
  }
});

app.post("/pseudonyms", async (req, res) => {
  const name = req.body?.name;
  if (typeof name !== "string" || !/^[a-zA-Z0-9_-]{3,20}$/.test(name)) {
    return res.status(400).json({
      message:
        "Le pseudonyme doit contenir 3 à 20 caractères : lettres sans accent, chiffres, tiret ou underscore.",
    });
  }

  const token = randomBytes(32).toString("hex");
  const { rows } = await db.query(
    `INSERT INTO pseudonyms (name, name_key, token_hash)
     VALUES ($1, $2, $3)
     ON CONFLICT (name_key) DO NOTHING
     RETURNING id`,
    [name, name.toLowerCase(), hash(token)],
  );
  if (!rows.length) {
    return res.status(409).json({ message: "Ce pseudonyme est déjà pris." });
  }
  res.status(201).json({ id: rows[0].id, name, token });
});

app.post("/messages", async (req, res) => {
  const { rows: authors } = await db.query(
    "SELECT id, name FROM pseudonyms WHERE token_hash = $1",
    [hash(req.get("X-Pseudonym-Token") ?? "")],
  );
  if (!authors.length) {
    return res.status(401).json({ message: "Jeton absent ou invalide." });
  }

  const { content: raw } = req.body ?? {};
  const content = typeof raw === "string" ? raw.trim() : "";
  if (!content || content.length > 500 || content.includes("\0")) {
    return res.status(400).json({
      message: "Le message doit contenir entre 1 et 500 caractères.",
    });
  }

  const { rows } = await db.query(
    `INSERT INTO messages (pseudonym_id, content)
     VALUES ($1, $2)
     RETURNING id, content, created_at AS "createdAt"`,
    [authors[0].id, content],
  );
  res.status(201).json({ ...rows[0], pseudonym: authors[0].name });
});

app.get("/messages", async (req, res) => {
  const limit = Number(req.query.limit ?? 20);
  const offset = Number(req.query.offset ?? 0);
  if (
    !Number.isInteger(limit) ||
    limit < 1 ||
    limit > 100 ||
    !Number.isSafeInteger(offset) ||
    offset < 0
  ) {
    return res.status(400).json({ message: "Pagination invalide." });
  }

  const { rows: items } = await db.query(
    `SELECT m.id, p.name AS pseudonym, m.content, m.created_at AS "createdAt"
     FROM messages m
     JOIN pseudonyms p ON p.id = m.pseudonym_id
     ORDER BY m.created_at DESC, m.id DESC
     LIMIT $1 OFFSET $2`,
    [limit, offset],
  );
  const { rows } = await db.query(
    "SELECT count(*)::int AS total FROM messages",
  );
  res.json({ items, total: rows[0].total });
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status ?? 500).json({ message: "Erreur lors du traitement." });
});

async function start() {
  await db.query(`
    CREATE TABLE IF NOT EXISTS pseudonyms (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      name varchar(20) NOT NULL,
      name_key varchar(20) NOT NULL UNIQUE,
      token_hash char(64) NOT NULL UNIQUE,
      created_at timestamptz NOT NULL DEFAULT now()
    );
    CREATE TABLE IF NOT EXISTS messages (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      pseudonym_id uuid NOT NULL REFERENCES pseudonyms (id),
      content text NOT NULL,
      created_at timestamptz NOT NULL DEFAULT now()
    );
    CREATE INDEX IF NOT EXISTS messages_created_at_idx ON messages (created_at);
  `);
  app.listen(PORT, () => console.log(`API démarrée sur le port ${PORT}`));
}

process.on("SIGTERM", () => process.exit(0));
start();
