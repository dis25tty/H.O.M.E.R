import React, { useState } from "react";
import { Check, Palette, X } from "lucide-react";
export type Design = "studio" | "coastal" | "editorial" | "midnight";
export function readDesigns(): Record<string, Design> {
  try {
    return JSON.parse(localStorage.getItem("homer-page-designs") || "{}");
  } catch {
    return {};
  }
}
const designs = [
  { id: "studio", name: "Studio", note: "A fresh perspective", detail: "Warm paper · ink navigation · a little optimism" },
  {
    id: "coastal",
    name: "Coastal",
    note: "Warm, spacious & grounded",
    detail: "Soft cards · sage accents · a generous workspace",
  },
  {
    id: "editorial",
    name: "Editorial",
    note: "A little more intentional",
    detail: "Serif headlines · paper tones · a focused reading layout",
  },
  {
    id: "midnight",
    name: "Midnight",
    note: "For your after-hours flow",
    detail: "Deep navy · compact navigation · crisp blue accents",
  },
] as const;
export function DesignPicker({
  page,
  value,
  onChange,
}: {
  page: string;
  value: Design;
  onChange: (design: Design) => void;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div className="design-picker">
      <button
        className="design-trigger"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
      >
        <Palette size={16} /> Page design{" "}
        <span>{designs.find((d) => d.id === value)?.name}</span>
      </button>
      {open && (
        <section
          className="design-gallery"
          aria-label={`Design options for ${page}`}
        >
          <div className="design-gallery-heading">
            <div>
              <strong>Make this space yours.</strong>
              <p>Choose a mood for {page}. Your choice stays with this page.</p>
            </div>
            <button
              className="icon-button"
              onClick={() => setOpen(false)}
              aria-label="Close design options"
            >
              <X size={18} />
            </button>
          </div>
          <div className="design-options">
            {designs.map((d) => (
              <button
                key={d.id}
                aria-pressed={value === d.id}
                className={`design-option ${d.id}`}
                onClick={() => onChange(d.id)}
              >
                <span className="design-mini">
                  <i />
                  <span>
                    <b />
                    <em />
                    <span>
                      <i />
                      <i />
                      <i />
                    </span>
                    <em />
                  </span>
                </span>
                <strong>
                  {d.name} {value === d.id && <Check size={16} />}
                </strong>
                <span>{d.note}</span>
                <small>{d.detail}</small>
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
