# Le Lu — Personal Website

Source for [lulelaboratory.github.io](https://lulelaboratory.github.io/).

A research-led, single-page academic site: one centred reading column under a
compact sticky top bar (name, section links, light/dark toggle). Plain HTML,
CSS and JavaScript — no build step, no framework, no dependencies.

## Page structure

1. **Identity + intro** — portrait, name, role, location, short intro, contact
   links and focus areas
2. **Recent** — a small dated strip that links to the entries below
3. **Research areas** — four cards, each linking to its related publications,
   patents, software or experience
4. **Publications** — preprints, then journal articles, set as a bibliography
5. **Patents**
6. **Software & tools**
7. **Experience**
8. **Education**, **Courses & certifications**, **Languages** — one compact block
9. Footer

Every entry in Publications, Patents and Software carries a type badge
(`Preprint`, `Journal`, `Patent`, `Software`) and a research area
(`data-area`: `semiconductor`, `ai-science`, `geometry` or `chemistry`).
The area filter at the top of Publications shows one area across all three
sections.

## Files

- `index.html` — page markup, metadata (Open Graph, Twitter card, JSON-LD
  `Person`) and a small inline script that applies a saved theme before first
  paint
- `style.css` — all styling: light and dark themes (follows
  `prefers-color-scheme`, overridable with the toggle), responsive layout from
  phone to desktop, reduced-motion handling and a print stylesheet that prints
  the page as a compact CV
- `script.js` — progressive enhancement only: theme toggle (saved in
  `localStorage`), section menu on small screens, active-section highlight in
  the top bar, the area filter, and the time at the current employer computed
  from its start date
- `favicon.svg` — "LL" monogram
- `images/profile.jpg` — portrait photo
- `ModelsComparison_v1.02.html` — interactive Curve Fitting Model Comparison tool
- `ads.txt`, `LICENSE`

The page is fully readable and navigable with JavaScript turned off: the
filter and theme toggle are hidden, all entries are shown, and the theme
follows the system setting.

## Editing notes

- To add a publication, patent or tool, copy an existing `<li class="entry">`
  in `index.html`, give it a unique `id`, and set its `data-area`. Link to it
  from the Recent strip or a research-area card with `href="#that-id"`.
- Colours and fonts are CSS custom properties at the top of `style.css`. The
  dark palette is listed twice there (system preference and manual choice);
  change both.
- After changing `style.css` or `script.js`, bump the `?v=` cache-busting
  query on both in `index.html`, and update "Last updated" in the footer.

## Local preview

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

## Deploy

GitHub Pages serves directly from the `main` branch.
