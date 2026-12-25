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

app.listen(3000, () => console.log("API : http://localhost:3000"));