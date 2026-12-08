export const colorGroups = [
  {
    title: "Canvas and Surfaces",
    items: [
      { token: "--ds-color-bg", value: "#070B18", label: "Main Background", cssVar: "var(--ds-color-bg)" },
      { token: "--ds-color-bg-secondary", value: "#0D1630", label: "Secondary Navy", cssVar: "var(--ds-color-bg-secondary)" },
      { token: "--ds-color-bg-elevated", value: "#111C35", label: "Elevated Fallback", cssVar: "var(--ds-color-bg-elevated)" },
      { token: "--ds-color-surface", value: "rgba(255, 255, 255, 0.06)", label: "Surface Primary", cssVar: "var(--ds-color-surface)" },
      { token: "--ds-color-surface-hover", value: "rgba(255, 255, 255, 0.09)", label: "Surface Hover", cssVar: "var(--ds-color-surface-hover)" },
      { token: "--ds-color-border", value: "rgba(255, 255, 255, 0.12)", label: "Glass Border", cssVar: "var(--ds-color-border)" },
    ],
  },
  {
    title: "Accents and Glow",
    items: [
      { token: "--ds-color-accent-fill", value: "#2563EB", label: "Primary Button Fill", cssVar: "var(--ds-color-accent-fill)" },
      { token: "--ds-color-accent", value: "#3B82F6", label: "Primary Blue", cssVar: "var(--ds-color-accent)" },
      { token: "--ds-color-electric", value: "#60A5FA", label: "Electric Blue", cssVar: "var(--ds-color-electric)" },
      { token: "--ds-color-cyan", value: "#22D3EE", label: "Cyan Highlight", cssVar: "var(--ds-color-cyan)" },
      { token: "--ds-color-glow", value: "rgba(59, 130, 246, 0.25)", label: "Blue Glow", cssVar: "var(--ds-color-glow)" },
    ],
  },
  {
    title: "Typography and Feedback",
    items: [
      { token: "--ds-color-text", value: "#F8FAFC", label: "Text Primary", cssVar: "var(--ds-color-text)" },
      { token: "--ds-color-text-secondary", value: "#CBD5E1", label: "Text Secondary", cssVar: "var(--ds-color-text-secondary)" },
      { token: "--ds-color-text-muted", value: "#94A3B8", label: "Text Muted", cssVar: "var(--ds-color-text-muted)" },
      { token: "--ds-color-like", value: "#FF4D6D", label: "Social Like", cssVar: "var(--ds-color-like)" },
      { token: "--ds-color-success", value: "#22C55E", label: "Success State", cssVar: "var(--ds-color-success)" },
      { token: "--ds-color-error", value: "#EF4444", label: "Error Border", cssVar: "var(--ds-color-error)" },
      { token: "--ds-color-error-text", value: "#F87171", label: "Error Text", cssVar: "var(--ds-color-error-text)" },
    ],
  },
];

export const typeSamples = [
  {
    role: "Display",
    meta: "--ds-text-display / 700 / 1.2",
    className: "ds-sg-type-display",
    sample: "Midnight Glass Interface",
  },
  {
    role: "Heading",
    meta: "--ds-text-2xl / 700 / 1.2",
    className: "ds-sg-type-h2",
    sample: "Focused conversations over frosted navy depth",
  },
  {
    role: "Subheading",
    meta: "--ds-text-xl / 600 / 1.35",
    className: "ds-sg-type-h3",
    sample: "Clean spatial hierarchy for photo feeds and profiles",
  },
  {
    role: "Body",
    meta: "--ds-text-md / 400 / 1.5",
    className: "ds-sg-type-body",
    sample: "Plus Jakarta Sans keeps captions, comments, and action controls effortless to read on deep navy.",
  },
  {
    role: "Secondary",
    meta: "--ds-text-sm / 400 / 1.5",
    className: "ds-sg-type-secondary",
    sample: "Timestamps, profile bios, and supporting field hints stay legible across surfaces.",
  },
  {
    role: "Caption",
    meta: "--ds-text-xs / 500 / 1.5",
    className: "ds-sg-type-muted",
    sample: "Updated 4 minutes ago at Marina Pier",
  },
];

export const avatarSampleSvg =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 80 80'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='0' x2='1' y2='1'%3E%3Cstop offset='0%25' stop-color='%231D4ED8'/%3E%3Cstop offset='100%25' stop-color='%2322D3EE'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='80' height='80' fill='%230D1630'/%3E%3Ccircle cx='40' cy='31' r='14' fill='url(%23g)'/%3E%3Cpath d='M16 70c4-14 14-20 24-20s20 6 24 20' fill='url(%23g)'/%3E%3C/svg%3E";
