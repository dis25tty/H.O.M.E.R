import type { CSSProperties } from "react";
import "./page-atmosphere.css";

type Atmosphere = {
  image: string | null;
  accent: string;
  base: string;
  panel: string;
  raised: string;
  border: string;
  font?: string;
};
const serif = 'Georgia, "Times New Roman", serif';
const atmospheres: Record<string, Atmosphere> = {
  Today: { image: null, accent: "#91d7ff", base: "#080f20", panel: "#111f37", raised: "#1c304f", border: "#436180" },
  Chat: { image: "chat", accent: "#efb9b0", base: "#170f1b", panel: "#2c202f", raised: "#3d2b3d", border: "#785566" },
  Wellness: { image: "wellness", accent: "#a6ddb8", base: "#071912", panel: "#142d23", raised: "#203f30", border: "#52775a", font: serif },
  Jobs: { image: "jobs", accent: "#f0bc89", base: "#091421", panel: "#172a3c", raised: "#243b4d", border: "#627283" },
  "Govt Exams": { image: "govt-exams", accent: "#e9c38b", base: "#191511", panel: "#302a23", raised: "#43382b", border: "#887153", font: serif },
  Applications: { image: "applications", accent: "#c7d5f6", base: "#111724", panel: "#222e42", raised: "#30415b", border: "#647998" },
  Money: { image: "money", accent: "#e0c68e", base: "#081812", panel: "#142e25", raised: "#254235", border: "#6e7d5c" },
  Learning: { image: "learning", accent: "#eac294", base: "#1a100e", panel: "#32241e", raised: "#49342a", border: "#8b6952", font: serif },
  Journal: { image: "journal", accent: "#d1c2ee", base: "#121223", panel: "#27283e", raised: "#393a52", border: "#74708d", font: serif },
  Memory: { image: "memory", accent: "#a8cef2", base: "#0c1627", panel: "#1b2c46", raised: "#2a3f5e", border: "#57779c" },
  Settings: { image: "settings", accent: "#aed6de", base: "#111719", panel: "#222e32", raised: "#334247", border: "#627a80" },
};

export function pageAtmosphereStyle(page: string): CSSProperties | undefined {
  const scene = atmospheres[page];
  if (!scene) return undefined;
  return {
    "--page-art": scene.image ? `url("/generated/pages/${scene.image}.jpg")` : "none",
    "--page-accent": scene.accent,
    "--page-base": scene.base,
    "--page-panel": scene.panel,
    "--page-raised": scene.raised,
    "--page-border": scene.border,
    "--page-heading-font": scene.font || '"Avenir Next", "Segoe UI", sans-serif',
  } as CSSProperties;
}

export function PageAtmosphere({ page }: { page: string }) {
  if (!atmospheres[page]) return null;
  return <div className="page-atmosphere-background" aria-hidden="true"><div /></div>;
}
