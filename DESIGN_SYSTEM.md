# KodNest Premium Build System

**Design System v1.0** — Calm, intentional, coherent, confident.  
A B2C product design system. Not flashy. Not loud. One mind.

---

## 1. Design Philosophy

- **Calm** — No animation noise, no visual clutter, no urgency tricks.
- **Intentional** — Every element has a purpose. No decoration for its own sake.
- **Coherent** — Same patterns everywhere. No visual drift between pages.
- **Confident** — Clear hierarchy, generous space, decisive typography.

**Do not use:** Gradients, glassmorphism, neon colors, bounce/parallax, playful or hackathon-style visuals.

---

## 2. Color System (Maximum 4 Colors)

| Role        | Token              | Value     | Usage                          |
|------------|--------------------|-----------|--------------------------------|
| Background | `--color-bg`       | `#F7F6F3` | Page and surface background    |
| Primary    | `--color-text`     | `#111111` | Headings, body, primary text   |
| Accent     | `--color-accent`   | `#8B0000` | Primary actions, links, focus  |
| Success    | `--color-success`  | Muted green | Success states, confirmations |
| Warning    | `--color-warning`  | Muted amber | Warnings, caution             |

- **No fifth color.** Use opacity or border variants of these if needed.
- **No gradients.** Solid fills only.

---

## 3. Typography

### Headings
- **Font:** Serif (e.g. Lora, Source Serif Pro, or system serif).
- **Style:** Large, confident, generous letter-spacing.
- **Sizes:** Scale from 2rem (context header) down; no random sizes.

### Body
- **Font:** Clean sans-serif (e.g. Inter, system-ui).
- **Size:** 16–18px.
- **Line height:** 1.6–1.8.
- **Measure:** Max 720px for text blocks.

**Rules:** No decorative fonts. No arbitrary font sizes. Use the defined scale only.

---

## 4. Spacing System

**Allowed scale only:** `8px` · `16px` · `24px` · `40px` · `64px`

- **Never use:** 13px, 27px, 33px, or any value not on this scale.
- Whitespace is part of the design. Use it consistently.

| Token           | Value |
|-----------------|-------|
| `--space-xs`    | 8px   |
| `--space-sm`    | 16px  |
| `--space-md`    | 24px  |
| `--space-lg`    | 40px  |
| `--space-xl`    | 64px  |

---

## 5. Global Layout Structure

Every page follows this structure, in order:

```
[ Top Bar ]
[ Context Header ]
[ Primary Workspace (70%) | Secondary Panel (30%) ]
[ Proof Footer ]
```

### 5.1 Top Bar
- **Left:** Project name (plain text or link).
- **Center:** Progress indicator — "Step X / Y" (e.g. Step 2 / 5).
- **Right:** Status badge — one of: **Not Started** · **In Progress** · **Shipped**.
- Same height and padding on every page.

### 5.2 Context Header
- **Headline:** Large serif, one line when possible.
- **Subtext:** One line, clear purpose. No hype language.
- Sets the intent of the current step.

### 5.3 Primary Workspace (70% width)
- Main product interaction lives here.
- Clean cards, predictable components.
- No crowding. Use the spacing scale.

### 5.4 Secondary Panel (30% width)
- **Step explanation** — Short, scannable.
- **Copyable prompt box** — Monospace or clear font.
- **Actions:** Copy · Build in Lovable · It Worked · Error · Add Screenshot.
- Calm styling. No heavy borders or shadows.

### 5.5 Proof Footer (persistent, bottom)
- **Checklist style:**  
  □ UI Built · □ Logic Working · □ Test Passed · □ Deployed
- Each checkbox requires user proof input.
- Stays visible (sticky or fixed) so progress is always clear.

---

## 6. Component Rules

### Buttons
- **Primary:** Solid deep red (`--color-accent`). One primary per section when possible.
- **Secondary:** Outlined (border same as accent, transparent fill).
- **Same everywhere:** One hover effect, one border-radius. No exceptions.

### Inputs
- Clean borders. No heavy shadows.
- Clear focus state (e.g. accent border or ring).
- Use spacing scale for padding.

### Cards
- Subtle border (e.g. 1px solid neutral).
- No drop shadows.
- Balanced padding from spacing scale.

### Badges & Status
- Status badge (Not Started / In Progress / Shipped) uses the same border-radius and padding as buttons.
- Muted background for neutral states.

---

## 7. Interaction Rules

- **Transitions:** 150–200ms, `ease-in-out` only.
- **No bounce.** No parallax. No decorative motion.
- Hover/focus only where they add clarity.

---

## 8. Error & Empty States

### Errors
- Explain **what went wrong** and **how to fix it**.
- Never blame the user. Tone: helpful, neutral.

### Empty states
- Provide a **next action** (e.g. "Add your first item" with a clear CTA).
- Never feel dead. One sentence + one action minimum.

---

## 9. File Structure (Design Assets)

```
kodnest/
├── DESIGN_SYSTEM.md          (this document)
├── styles.css                (single entry: imports tokens, base, components)
├── design-tokens.css         (colors, spacing, type, motion)
├── base.css                  (layout, reset, global structure)
└── components.css            (buttons, inputs, cards, footer, badges)
```

**Usage:** Link `styles.css` in your app to load the full system.

---

## 10. Consistency Checklist

- [ ] Only 4 colors in use.
- [ ] Only 8, 16, 24, 40, 64px for spacing.
- [ ] Serif for headings, sans-serif for body; max 720px for text blocks.
- [ ] Every page has: Top Bar → Context Header → Workspace + Panel → Proof Footer.
- [ ] Buttons: one primary style, one secondary; same hover and radius.
- [ ] Transitions 150–200ms ease-in-out only.
- [ ] Errors and empty states are helpful and actionable.

---

*KodNest Premium Build System — one mind, no drift.*
