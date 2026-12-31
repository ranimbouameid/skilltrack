import express from "express";
import { Pool } from "pg";

const app = express();
app.use(express.json());

const db = new Pool({ connectionString: process.env.DATABASE_URL });
const colonnes =
  "id, titre, formateur, to_char(date, 'YYYY-MM-DD') AS date, places, inscrits, categorie";

app.get("/api/formations", async (_req, res) => {
  const resultat = await db.query(`SELECT ${colonnes} FROM formations ORDER BY id`);
  res.json(resultat.rows);
});

app.post("/api/formations", async (req, res) => {
  const { titre, formateur, date, places, categorie } = req.body ?? {};
  if (!titre || !formateur || !date || !Number.isInteger(places) || places < 1 ||
      !["Web", "Fabrication"].includes(categorie)) {
    res.status(400).json({ message: "Données invalides" });
    return;
  }
  const resultat = await db.query(
    `INSERT INTO formations (titre, formateur, date, places, categorie)
     VALUES ($1, $2, $3, $4, $5) RETURNING ${colonnes}`,
    [titre, formateur, date, places, categorie]
  );
  res.status(201).json(resultat.rows[0]);
});

app.post("/api/formations/:id/inscriptions", async (req, res) => {
  const id = Number(req.params.id);
  const nom = String(req.body?.nom ?? "").trim();
  const email = String(req.body?.email ?? "").trim().toLowerCase();
  if (!Number.isInteger(id) || !nom || !email.includes("@")) {
    res.status(400).json({ message: "Données invalides" });
    return;
  }
  const resultat = await db.query(
    `WITH place AS (
       UPDATE formations SET inscrits = inscrits + 1
       WHERE id = $1 AND inscrits < places
         AND NOT EXISTS (SELECT 1 FROM inscriptions
                         WHERE formation_id = $1 AND email = $3::text)
       RETURNING id
     )
     INSERT INTO inscriptions (formation_id, nom, email)
     SELECT id, $2::text, $3::text FROM place RETURNING id`,
    [id, nom, email]
  );
  if (resultat.rowCount === 0) {
    res.status(409).json({ message: "Formation complète ou déjà inscrit" });
    return;
  }
  res.status(201).json(resultat.rows[0]);
});

app.listen(3000, () => console.log("API : http://localhost:3000"));