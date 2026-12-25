import type { FormEvent } from "react";
import type { Formation } from "./types";

interface Props {
  onAjouter: (formation: Omit<Formation, "id">) => void;
}

export default function FormulaireFormation({ onAjouter }: Props) {
  function envoyer(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const d = new FormData(form);
    onAjouter({
      titre: String(d.get("titre")),
      formateur: String(d.get("formateur")),
      date: String(d.get("date")),
      places: Number(d.get("places")),
      inscrits: 0,
      categorie: d.get("categorie") === "Web" ? "Web" : "Fabrication",
    });
    form.reset();
  }

  return (
    <form className="formulaire" onSubmit={envoyer}>
      <input name="titre" aria-label="Titre" placeholder="Titre" required />
      <input name="formateur" aria-label="Formateur" placeholder="Formateur" required />
      <input name="date" aria-label="Date" type="date" required />
      <input name="places" aria-label="Places" type="number" min="1" placeholder="Places" required />
      <select name="categorie" aria-label="Catégorie">
        <option>Web</option>
        <option>Fabrication</option>
      </select>
      <button>Ajouter la formation</button>
    </form>
  );
}