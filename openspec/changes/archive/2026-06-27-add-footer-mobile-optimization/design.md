## Context

ZoomFromTheMoon is a single-page browser app (`public/index.html`) with inline CSS and vanilla JS. It has no build step, no framework, and no component system. The page currently ends after the result/status area with no footer. On small screens, form input rows (`display: flex; gap: 0.5rem`) can overflow rather than wrap, and the fixed `max-width: 720px` body leaves little room on narrow viewports.

## Goals / Non-Goals

**Goals:**
- Add a footer matching the provided template (company name, address, contact email, copyright)
- Update branding to ZoomFromTheMoon, email to `zoomfromthemoon-preorder@outlook.com`
- Make input rows wrap and fill available width on mobile using flexbox `flex-wrap: wrap`
- Keep dark theme consistent with existing `#0b1120` background palette

**Non-Goals:**
- No framework, build tool, or external CSS library
- No changes to backend (`src/`)
- No navigation links, social links, or multi-column nav — only the three columns from the template (brand, company, contact)

## Decisions

**Inline CSS in `<style>` block** — The project has no stylesheet file; adding a `footer` rule block to the existing `<style>` tag is consistent and avoids a new file dependency.

**Flexbox wrap for `.row`** — Adding `flex-wrap: wrap` to `.row` and removing a fixed `min-width` from `input` elements lets the lat/lng pair stack vertically on narrow screens without breaking the desktop layout. Alternative (CSS Grid) would require more restructuring for no gain here.

**Footer uses `<footer>` semantic element** — Matches the provided template structure and is correct HTML5 semantics. The dark primary color is `#161b22` (the existing panel color), with `#e6edf3` text — reusing the existing palette rather than introducing new variables.

**Three-column footer grid, single-column on mobile** — `display: grid; grid-template-columns: 1fr 1fr 1fr` on desktop, `1fr` on mobile via media query, matching the original Tailwind template's responsive intent.

## Risks / Trade-offs

- [Risk] Footer visually separates from body content at wide viewports → Mitigation: use a top border and consistent background to anchor it
- [Risk] `flex-wrap: wrap` on `.row` changes layout for address search row too → Mitigation: accept this; on mobile it's better for the button to wrap below the input than to overflow

## Migration Plan

Single file edit to `public/index.html` — no deployment steps beyond serving the updated file. Rollback: revert the file.
