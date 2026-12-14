# Le Lu — Personal Website

Source for [lulelaboratory.github.io](https://lulelaboratory.github.io/).

A research-led, single-page academic site: one centred reading column under a
compact sticky top bar (name, section links, light/dark toggle). Plain HTML,
CSS and JavaScript — no build step, no framework, no dependencies.

## Page structure

1. **Hero** — in source order: identity (portrait, name, role, location),
   contact links, short intro, focus areas (numbered 01–05). On a phone they
   stack in that order, so the contact links are on the first screen; from
   tablet width up CSS grid puts the intro on the left and contact + focus
   areas in a column on the right. Each block exists once in the markup.
2. **Recent** — a small dated strip that links to the entries below
3. **Research areas** — four cells, each with its own colour and a list of
   links to its related publications, patents, software or experience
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
sections; its chips show how many entries each area has (counted from the
markup when the page loads), and the status line names the chosen area in full.

Each area has one quiet hue, used only for small marks next to the area's
written name: the top rule and dot of its research-area cell (which opens with
the short name), the dot before the area label of an entry, the dot on its
filter chip and the dot before the area label of a Recent item.

## Files

- `index.html` — page markup, metadata (Open Graph, Twitter card, JSON-LD
  `Person`) and a small inline script that applies a saved theme before first
  paint and falls back to the no-JavaScript layout if `script.js` fails to
  load or does not run
- `style.css` — all styling: light and dark themes (follows
  `prefers-color-scheme`, overridable with the toggle), responsive layout from
  phone to desktop, 44px touch targets on small screens and touch devices,
  reduced-motion and forced-colours handling, and a print stylesheet that
  prints the page as a compact CV
- `script.js` — progressive enhancement only: theme toggle (saved in
  `localStorage`), section menu on small screens, active-section highlight in
  the top bar, the area filter, and the time at the current employer computed
  from its start date. Each feature starts on its own, so one failing does not
  stop the others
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
  from the Recent strip or a research-area cell with `href="#that-id"`. The
  filter counts update by themselves.
- Publications and patents are numbered in the markup, not by CSS: set
  `data-n` on the new `<li>` and renumber the entries after it in the same
  list. (This keeps the numbers fixed while a filter is active.)
- A Recent item that belongs to an area gets `data-area` on its `<li>` and a
  `<span class="area-tag">` with the area's short name between the date and
  the text; copy an existing row. The short names are the ones on the filter
  chips, the entry tags and the research-area cells
  (`<p class="area__key">`): keep them the same everywhere.
- The Patents and Software lists carry `data-filter-group`, like the two
  publication groups, so a list the filter has emptied is hidden as a whole.
- Link labels that repeat ("GitHub", "Reproducibility package", "Zenodo DOI")
  end with a visually hidden `<span class="sr-only">` naming what they belong
  to. Keep that when copying an entry and change the name inside it.
- There are two link styles: links inside text (ink colour, rust underline —
  the default for `<a>`) and stand-alone utility links (rust, small sans or
  mono — anything inside `.links` or `.related`, and `.link-button`). A new
  link should use one of them.
- Colours and fonts are CSS custom properties at the top of `style.css`. The
  dark palette is listed twice there (system preference and manual choice);
  change both. The same goes for the four area colours (`--area-semiconductor`,
  `--area-ai-science`, `--area-geometry`, `--area-chemistry`): light values in
  `:root`, dark values in both dark blocks, and the print block near the end of
  the file repeats the light values. They are mapped to elements through
  `[data-area]`. Keep each one at 3:1 contrast or better against the page
  background and against the filled filter chip.
- Fonts: the Google Fonts link in `index.html` asks only for the cuts in use —
  Inter 400/500/600, Source Serif 4 400/600 and 400 italic at one optical
  size. If the CSS starts using another weight or style, add it to that link.
  A second, tiny request fetches the display cut of Source Serif 4 (optical
  size 60, weight 550) holding only the distinct characters of the name
  (`&text=%20Leu`: space, L, e, u); `h1` is the only rule that uses weight
  550. If the name ever changes, list its distinct characters in `text=`.
  The `@font-face` rules at the top of `style.css` are local stand-ins sized
  to match while the web fonts load; they need no upkeep unless the typefaces
  change.
- `script.js` ends by adding the class `js-ready` to `<html>`; the inline
  script in `index.html` looks for it once the page has been parsed. Keep that
  as the last statement of the file.
- After changing `style.css` or `script.js`, bump the `?v=` cache-busting
  query on both in `index.html`, and update "Last updated" in the footer.

## Local preview

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

Web fonts are loaded from Google Fonts; offline, the page falls back to local
serif and sans faces.

## Deploy

GitHub Pages serves directly from the `main` branch.
