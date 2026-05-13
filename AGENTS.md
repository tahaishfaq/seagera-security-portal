<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

## Product UI

Before building or restyling UI, read **`DESIGN.md`** (ElevenLabs-inspired tokens: off-white canvas, warm ink, pill CTAs, pastel orbs for atmosphere only, **Google Sans** for body + display via the Google Fonts stylesheet in `app/layout.jsx`). Prefer existing `components/ui/*` patterns and CSS variables in `app/globals.css` over ad-hoc hex colors.

**Icons:** Shell navigation and top-bar actions use **Lineicons** (`@lineiconshq/react-lineicons` + `@lineiconshq/free-icons`) via `components/icons/AppLineicon.jsx`. Shadcn primitives still use **lucide-react** for chevrons, checks, etc.—do not mix libraries inside the same small control unless necessary.

**Shadcn / `components/ui`:** Prefer changing **shared primitives** (`button`, `input`, `card`, `label`, …) in `components/ui` so spacing, radii, and variants stay consistent app-wide. Avoid one-off Tailwind overrides on every page when the design system (`DESIGN.md` + CSS variables in `app/globals.css`) should drive the look instead.
