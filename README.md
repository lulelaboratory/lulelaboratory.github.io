# Le Lu (盧樂) — Personal Website

Source for [lulelaboratory.github.io](https://lulelaboratory.github.io/).

A research-led, single-page academic site: one centred reading column under a
compact sticky top bar (name, section links, language link, light/dark
toggle). Plain HTML, CSS and JavaScript — no build step, no framework, no
dependencies.

The page exists in two languages: English at `/` (`index.html`) and
Traditional Chinese at `/zh/` (`zh/index.html`). The 中文 / English link in
the top bar switches between them and keeps the reader's place.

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

- `index.html` — the English page: markup, metadata (Open Graph, Twitter card, JSON-LD
  `Person`) and a small inline script that applies a saved theme before first
  paint and falls back to the no-JavaScript layout if `script.js` fails to
  load or does not run
- `zh/index.html` — the same page in Traditional Chinese (see "The Chinese
  page" below)
- `style.css` — all styling, for both pages: light and dark themes (follows
  `prefers-color-scheme`, overridable with the toggle), responsive layout from
  phone to desktop, 44px touch targets on small screens and touch devices,
  reduced-motion and forced-colours handling, and a print stylesheet that
  prints the page as a compact CV
- `script.js` — progressive enhancement only, for both pages: theme toggle
  (saved in `localStorage`), section menu on small screens, active-section
  highlight in the top bar, the area filter, the time at the current employer
  computed from its start date, and the language link carrying the current
  section across. Each feature starts on its own, so one failing does not
  stop the others. The few words it writes (filter status, durations) are in
  a small English / Chinese table at the top, chosen by `<html lang>`
- `favicon.svg` — "LL" monogram
- `images/profile.jpg` — portrait photo
- `ModelsComparison_v1.02.html` — interactive Curve Fitting Model Comparison tool
- `robots.txt`, `sitemap.xml` — for search engines (see "Search engines")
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
  query on both in `index.html` and `zh/index.html`, and update "Last
  updated" in both footers.
- The Chinese name (盧樂) beside the English one in `h1` is
  `<span class="name-alt" lang="zh-Hant">`; on the Chinese page the two swap
  places. Its two characters come from a third tiny Google Fonts request,
  Noto Serif TC at weight 550 with `text=` holding just 盧 and 樂
  (URL-encoded). Other Chinese text uses the visitor's own Chinese fonts,
  listed in `--cjk-serif` and `--cjk-sans` at the top of `style.css`.

## The Chinese page

`zh/index.html` is a translation of `index.html`, element for element: same
sections, same ids, same classes. Keep them in step:

- Any change to one page goes into the other too. Add a new entry to both,
  with the same `id`, so in-page links and the language link land on it.
- Paths on the Chinese page start at the site root (`/style.css`,
  `/images/…`), because the page lives one folder down.
- Paper and patent titles and the formal citation lines stay in English,
  marked `lang="en"` (so they keep the italic and Latin typesetting and are
  read with an English voice). Summaries, captions, alt text and everything
  else are translated.
- Do not break a line of source between two Chinese characters: browsers
  turn that line break into a visible space. Break only next to Latin text
  or numbers (where a space belongs anyway), or keep the paragraph on one
  line.
- The JSON-LD block and the `hreflang` links are in both heads; change both.

## Search engines

Already in place: a descriptive `<title>` and description on each page
(with the Chinese name), `hreflang` links between the two languages,
Open Graph tags, JSON-LD (`ProfilePage` with a `Person` that lists the other
spellings of the name and the profiles in `sameAs`), `robots.txt` and
`sitemap.xml`. When a page changes, update its `<lastmod>` in `sitemap.xml`
and `dateModified` in its JSON-LD.

Things only the owner can do, which matter more than anything on the page:

1. **Google Search Console** (search.google.com/search-console): add the
   URL-prefix property `https://lulelaboratory.github.io/`, verify it with
   the HTML-tag method (paste the `<meta name="google-site-verification">`
   tag into the `<head>` of `index.html`), then submit `sitemap.xml` under
   Sitemaps and use URL Inspection → "Request indexing" for `/` and `/zh/`.
2. **Bing Webmaster Tools** (its index also serves DuckDuckGo and Yahoo):
   import the site from Search Console.
3. **Link to the site** from every profile that has a website field:
   GitHub profile, LinkedIn (Contact info → Website), ORCID (Websites &
   social links), Google Scholar (Homepage), the blog, and the MLIP Hub and
   tool READMEs. Search engines find and rank a personal page mainly through
   such links.

## Local preview

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

Web fonts are loaded from Google Fonts; offline, the page falls back to local
serif and sans faces.

## Deploy

GitHub Pages serves directly from the `main` branch.
