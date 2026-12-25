export interface Formation {
  id: number;
  titre: string;
  formateur: string;
  date: string;
  places: number;
  inscrits: number;
  categorie: "Web" | "Fabrication";
}