## Why

The ZoomFromTheMoon app is missing a footer, leaving the page without branding, contact information, or company identification. Mobile layout also needs improvement — form input rows wrap poorly on small screens.

## What Changes

- Add a branded footer with company info (Rehka Solution GmbH), contact email, and copyright notice
- Replace product name/branding from any placeholder with ZoomFromTheMoon
- Update contact email to `zoomfromthemoon-preorder@outlook.com`
- Improve mobile responsiveness: use flexbox with wrapping for input rows so they auto-size on small screens

## Capabilities

### New Capabilities

- `site-footer`: Persistent footer section at the bottom of the page with company name, address, contact email, and copyright

### Modified Capabilities

- `mobile-layout`: Existing input rows and form controls gain responsive flexbox sizing so they wrap and fill on small-screen viewports

## Impact

- `public/index.html`: Add footer HTML, update CSS for mobile-responsive inputs and layout
- No backend changes required
- No new dependencies
