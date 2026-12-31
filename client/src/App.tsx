import Inscription from "./Inscription";
import { useEffect, useState } from "react";
import type { Formation } from "./types";
import FormulaireFormation from "./FormulaireFormation";

export default function App() {
  const [formations, setFormations] = useState<Formation[]>([]);
  const [recherche, setRecherche] = useState("");
  const [erreur, setErreur] = useState("");

  useEffect(() => {
    fetch("/api/formations")
      .then((r) => {
        if (!r.ok) throw new Error();
        return r.json();
      })
      .then(setFormations)
      .catch(() => setErreur("Chargement impossible. Vérifiez que le serveur est démarré."));
  }, []);

  async function ajouter(f: Omit<Formation, "id">) {
    try {
      const r = await fetch("/api/formations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(f),
      });
      if (!r.ok) throw new Error();
      const creee: Formation = await r.json();
      setFormations((liste) => [...liste, creee]);
      setErreur("");
    } catch {
      setErreur("Ajout impossible. Vérifiez le serveur et réessayez.");
    }
  }

  const visibles = formations.filter((f) =>
    f.titre.toLowerCase().includes(recherche.toLowerCase())
  );
  const totalInscrits = formations.reduce((s, f) => s + f.inscrits, 0);
  const totalPlaces = formations.reduce((s, f) => s + f.places, 0);

  return (
    <div className="app">
      <aside>
        <strong className="logo">SkillTrack</strong>
        <span className="actif">Formations</span>
      </aside>

      <main>
        <header>
          <div>
            <h1>Formations</h1>
            <p>{totalInscrits} inscrits sur {totalPlaces} places</p>
          </div>
          <input
            type="search"
            aria-label="Rechercher une formation"
            placeholder="Rechercher une formation"
            value={recherche}
            onChange={(e) => setRecherche(e.target.value)}
          />
        </header>

        <FormulaireFormation onAjouter={ajouter} />
        {erreur && <p role="alert">{erreur}</p>}

        <div className="grille">
          {visibles.map((f) => (
            <article key={f.id} className="carte">
              <span className={`badge ${f.categorie}`}>{f.categorie}</span>
              <h2>{f.titre}</h2>
              <p>{f.formateur}</p>
              <p>{new Date(f.date).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })}</p>
              <progress value={f.inscrits} max={f.places} />
              <small>
                {f.inscrits === f.places ? "Complet" : `${f.places - f.inscrits} places restantes`}
              </small>
              <Inscription
  formationId={f.id}
  onInscrit={() =>
    setFormations((liste) =>
      liste.map((x) => (x.id === f.id ? { ...x, inscrits: x.inscrits + 1 } : x))
    )
  }
/>
            </article>
          ))}
        </div>
        {visibles.length === 0 && <p>Aucune formation à afficher.</p>}
      </main>
    </div>
  );
}