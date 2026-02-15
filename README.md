# KodNest Premium Build System

Design system for KodNest. Calm, intentional, coherent, confident.

## Contents

- **DESIGN_SYSTEM.md** — Full specification (philosophy, colors, typography, layout, components).
- **styles.css** — Single entry point: link this to apply the system.
- **design-tokens.css** — CSS variables (colors, spacing, type, motion).
- **base.css** — Layout structure: Top Bar, Context Header, Workspace + Panel, Proof Footer.
- **components.css** — Buttons, inputs, cards, panel actions, proof footer, error/empty states.

## Using the design system

1. Link `styles.css` in your HTML (or import it in your main CSS/JS bundle).
2. Use the class names and structure defined in DESIGN_SYSTEM.md (e.g. `.kn-app`, `.kn-topbar`, `.kn-btn--primary`).
3. Optional: load a serif for headings (e.g. [Source Serif 4](https://fonts.google.com/specimen/Source+Serif+4)) and a sans-serif for body (e.g. [Inter](https://fonts.google.com/specimen/Inter)) to match the tokens.

No product features are included; this is the design foundation only.
