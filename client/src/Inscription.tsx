import { useState } from "react";
import type { FormEvent } from "react";

interface Props {
  formationId: number;
  onInscrit: () => void;
}

export default function Inscription({ formationId, onInscrit }: Props) {
  const [message, setMessage] = useState("");
  const style = { width: "100%", minWidth: 0, marginTop: 8 };

  async function envoyer(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    try {
      const r = await fetch(`/api/formations/${formationId}/inscriptions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      });
      if (!r.ok) {
        setMessage(r.status === 409 ? "Complet ou déjà inscrit." : "Inscription impossible.");
        return;
      }
      form.reset();
      setMessage("Inscription enregistrée.");
      onInscrit();
    } catch {
      setMessage("Serveur inaccessible.");
    }
  }

  return (
    <form onSubmit={envoyer}>
      <input name="nom" aria-label="Nom" placeholder="Nom" required style={style} />
      <input name="email" aria-label="E-mail" type="email" placeholder="E-mail" required style={style} />
      <button style={style}>S'inscrire</button>
      <p role="status">{message}</p>
    </form>
  );
}