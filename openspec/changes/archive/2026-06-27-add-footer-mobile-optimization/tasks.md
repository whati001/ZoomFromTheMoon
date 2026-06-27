## 1. Mobile Layout Improvements

- [x] 1.1 Add `flex-wrap: wrap` to the `.row` CSS rule in `public/index.html`
- [x] 1.2 Update `input` CSS rule to use `flex: 1 1 0; min-width: 0` so inputs shrink and grow with the container
- [x] 1.3 Verify address search row and lat/lng row wrap correctly on a 375px viewport (no horizontal scroll)

## 2. Footer HTML

- [x] 2.1 Add `<footer>` element at the bottom of `<body>` in `public/index.html`, after `#encoding-loader`, using a three-column grid layout (brand, company, contact)
- [x] 2.2 Populate brand column: ZoomFromTheMoon name and tagline ("Generate cinematic space-to-address zoom GIFs. Simple, fast, runs entirely in your browser.")
- [x] 2.3 Populate company column: Rehka Solution GmbH, Wuenschendorf 248, 8200 Gleisdorf, Austria
- [x] 2.4 Populate contact column: `zoomfromthemoon-preorder@outlook.com`
- [x] 2.5 Add copyright line: "© 2026 Rehka Solution GmbH. All rights reserved."

## 3. Footer CSS

- [x] 3.1 Add `footer` CSS block to the `<style>` section: dark background (`#161b22`), `#e6edf3` text, `padding: 3rem 1rem`, top border `1px solid #30363d`
- [x] 3.2 Add `.footer-grid` CSS: `display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 2rem` on desktop, single column on mobile via `@media (max-width: 640px)`
- [x] 3.3 Add `.footer-bottom` CSS: centered text, smaller font size, top border, `opacity: 0.75`, `margin-top: 2rem; padding-top: 1rem`
- [x] 3.4 Verify footer renders correctly on desktop (three columns side by side) and mobile (stacked single column)
