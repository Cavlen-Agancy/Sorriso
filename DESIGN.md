# Sorriso Design System

Source of truth for the visual language. These tokens are the ones already
implemented in `tailwind.config.ts` and `app/assets/css/main.css`. No new
colors, fonts, or radii are introduced here.

## Brand

Sorriso Dental Clinics. A local appointment-booking site for a dental clinic.
Voice: factual and calm. No unsourced claims, testimonials, statistics, or
stock/salon imagery.

## Color

| Token | Hex | Tailwind |
|---|---|---|
| Brand blue | `#246C95` | `brand-blue`, `primary` |
| Brand yellow | `#FCCE0C` | `brand-yellow`, `accent` |
| Ink | `#0F2330` | `ink`, `brand-black` |
| Deep blue | `#123A52` | `blue-900`, `navy` |
| Paper | `#FFFCF5` | `paper` |
| Sand | `#F6F0E3` | `sand`, `cream` |
| Line | `#E6DFCF` | `line` |

Yellow is the primary-action accent. Ink text on yellow is mandatory for AA
contrast (`on-accent`). Use one accent per page; do not mix in other hues.

## Typography

- Display / headings: Cormorant Garamond (`font-heading`) with an editorial
  scale (`text-fluid-h1`, `text-fluid-h2`).
- Body / UI: Inter (`font-sans`).
- Numbers and phone numbers use the body sans, never a monospace face.
- Buttons are sentence case. Reserve `tracking-subline` for small labels only.

## Layout and shape

- Max content width: `max-w-container` (1200px).
- Consistent radii: `rounded-md` (14px) for panels, `rounded-full` for
  interactive pills, `rounded-sm` (6px) for small controls.
- Prefer whitespace, hairline dividers, and editorial type over stacked cards.
- Asymmetric two-column layouts collapse to one column below 768px.
- Touch targets at least 44px. Visible focus rings everywhere.

## Motion

Restrained and motivated: hero reveal, one-time scroll reveal, hover feedback,
smile-arc draw. All motion is disabled under `prefers-reduced-motion`. No
infinite decorative loops, no parallax, no marquee.

## Imagery

Use the existing Sorriso logo assets in `public/brand/`. There is no dental or
clinic photography in the repository; do not substitute salon or stock photos.
The Home hero uses the brand panel (smile arc + wordmark) as the deliberate
art-directed alternative.
