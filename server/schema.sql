CREATE TABLE IF NOT EXISTS formations (
  id SERIAL PRIMARY KEY,
  titre TEXT NOT NULL,
  formateur TEXT NOT NULL,
  date DATE NOT NULL,
  places INTEGER NOT NULL CHECK (places > 0),
  inscrits INTEGER NOT NULL DEFAULT 0,
  categorie TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS inscriptions (
  id SERIAL PRIMARY KEY,
  formation_id INTEGER NOT NULL REFERENCES formations(id),
  nom TEXT NOT NULL,
  email TEXT NOT NULL,
  UNIQUE (formation_id, email)
);