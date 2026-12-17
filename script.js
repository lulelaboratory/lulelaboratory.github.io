/* lulelaboratory.github.io — progressive enhancement only.
   Everything on the page is readable and reachable without this file.

   1. Theme toggle (manual choice saved in localStorage)
   2. Section menu on small screens
   3. Active-section highlight in the top bar
   4. Area filter for publications, patents and software
   5. Time at TSMC, computed from the start date
   6. Language switch: keep the reader's place on the other page

   The page exists in English (index.html) and Chinese (zh/index.html); the
   few words this file writes come from the table below, picked by <html lang>.

   Each part is started on its own at the bottom of the file, so a failure in
   one of them cannot stop the others. The last statement tells the inline
   script in index.html that this file ran; if it never does, the page drops
   back to its no-JavaScript layout. */

(() => {
  'use strict';

  const root = document.documentElement;
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));

  // matchMedia can be missing altogether, and older Safari only has addListener.
  const media = (query) => (typeof window.matchMedia === 'function' ? window.matchMedia(query) : null);

  const onMediaChange = (list, handler) => {
    if (!list) return;
    if (typeof list.addEventListener === 'function') list.addEventListener('change', handler);
    else if (typeof list.addListener === 'function') list.addListener(handler);
  };

  const strings = {
    en: {
      entries: (n) => (n === 1 ? ' entry' : ' entries'),
      showingAll: (total) => `Showing all ${total} entries`,
      showing: (n, total, name) => `Showing ${n} of ${total} — ${name}`,
      years: (n) => `${n} ${n === 1 ? 'yr' : 'yrs'}`,
      months: (n) => `${n} ${n === 1 ? 'mo' : 'mos'}`,
    },
    zh: {
      entries: () => ' 項',
      showingAll: (total) => `顯示全部 ${total} 項`,
      showing: (n, total, name) => `顯示 ${n}／${total} 項 — ${name}`,
      years: (n) => `${n} 年`,
      months: (n) => `${n} 個月`,
    },
  };
  const t = /^zh\b/i.test(root.lang) ? strings.zh : strings.en;

  /* 1. Theme toggle -------------------------------------------------------
     The sun / moon icon is switched by the stylesheet, so it is right before
     this runs; the script only keeps the pressed state and the browser chrome
     colour in step. */

  function initTheme() {
    const button = $('.theme-toggle');
    if (!button) return;

    const systemDark = media('(prefers-color-scheme: dark)');
    const themeMetas = $$('meta[name="theme-color"]').map((meta) => ({
      meta,
      initial: meta.getAttribute('content'),
    }));

    const current = () => {
      const forced = root.getAttribute('data-theme');
      if (forced === 'light' || forced === 'dark') return forced;
      return systemDark && systemDark.matches ? 'dark' : 'light';
    };

    const sync = () => {
      button.setAttribute('aria-pressed', String(current() === 'dark'));
      // Keep the browser chrome in step with a manual choice.
      const forced = root.hasAttribute('data-theme');
      const background = forced ? getComputedStyle(root).getPropertyValue('--bg').trim() : '';
      themeMetas.forEach(({ meta, initial }) => meta.setAttribute('content', background || initial));
    };

    button.addEventListener('click', () => {
      const next = current() === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      try {
        localStorage.setItem('theme', next);
      } catch (error) {
        /* storage unavailable: the choice lasts for this visit only */
      }
      sync();
    });

    onMediaChange(systemDark, sync);
    sync();
  }

  /* 2. Section menu (small screens) --------------------------------------- */

  const nav = $('.nav');
  const navToggle = $('.nav__toggle');
  const navCurrent = $('.nav__current');
  const navDefaultLabel = navCurrent ? navCurrent.textContent : '';

  const menuIsOpen = () => !!navToggle && navToggle.getAttribute('aria-expanded') === 'true';

  function setMenu(open) {
    navToggle.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('is-open', open);
  }

  function initMenu() {
    if (!nav || !navToggle) return;

    navToggle.addEventListener('click', () => setMenu(!menuIsOpen()));

    // Close after choosing a section, on Escape, and when focus or a click leaves the menu.
    nav.addEventListener('click', (event) => {
      if (event.target.closest('.nav__list a')) setMenu(false);
    });

    document.addEventListener('click', (event) => {
      if (menuIsOpen() && !nav.contains(event.target)) setMenu(false);
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && menuIsOpen()) {
        setMenu(false);
        navToggle.focus();
      }
    });

    nav.addEventListener('focusout', (event) => {
      if (menuIsOpen() && event.relatedTarget && !nav.contains(event.relatedTarget)) setMenu(false);
    });

    // The menu only exists below 48rem (see style.css): reset it when the link row returns.
    onMediaChange(media('(min-width: 48rem)'), (event) => {
      if (event.matches && menuIsOpen()) setMenu(false);
    });
  }

  /* 3. Active-section highlight ------------------------------------------- */

  function initScrollSpy() {
    const bar = $('.topbar');
    const items = $$('.nav__list a')
      .map((link) => ({ link, section: document.getElementById(link.hash.slice(1)) }))
      .filter((item) => item.section);
    if (!items.length) return;

    let active = null;
    let ticking = false;

    const update = () => {
      ticking = false;
      // A section becomes current once its top passes a line a little below the bar.
      const line = (bar ? bar.offsetHeight : 0) + Math.min(window.innerHeight * 0.3, 260);
      let found = null;
      items.forEach((item) => {
        if (item.section.getBoundingClientRect().top <= line) found = item;
      });
      // The last section is short: make sure it can still become current.
      const atBottom = window.innerHeight + window.scrollY >= root.scrollHeight - 2;
      if (atBottom && window.scrollY > 0) found = items[items.length - 1];
      if (found === active) return;

      active = found;
      items.forEach((item) => {
        if (item === active) item.link.setAttribute('aria-current', 'location');
        else item.link.removeAttribute('aria-current');
      });
      if (navCurrent) navCurrent.textContent = active ? active.link.textContent : navDefaultLabel;
    };

    const request = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(update);
    };

    window.addEventListener('scroll', request, { passive: true });
    window.addEventListener('resize', request);
    window.addEventListener('load', request);
    update();
  }

  /* 4. Area filter --------------------------------------------------------- */

  function initFilter() {
    const filter = $('#area-filter');
    // Only the entries are filtered; chips, research-area cells and Recent rows
    // carry data-area too, for their colour mark.
    const entries = $$('.entry[data-area]');
    if (!filter || !entries.length) return;

    const chips = $$('[data-filter]', filter);
    const status = $('.filter__status', filter);
    const groups = $$('[data-filter-group]');
    const sections = $$('[data-filter-section]');
    let currentArea = 'all';

    // Short names come from the chips, full names from the research-area headings.
    const shortNames = {};
    const fullNames = {};
    chips.forEach((chip) => {
      shortNames[chip.dataset.filter] = chip.textContent.trim();
    });
    $$('.area[data-area]').forEach((cell) => {
      const heading = $('h3', cell);
      if (heading) fullNames[cell.dataset.area] = heading.textContent.trim();
    });

    // Per-area counts are read from the markup, so they cannot drift from it.
    chips.forEach((chip) => {
      const key = chip.dataset.filter;
      const total = key === 'all' ? entries.length : entries.filter((entry) => entry.dataset.area === key).length;
      const count = document.createElement('span');
      const unit = document.createElement('span');
      count.className = 'chip__count';
      count.textContent = String(total);
      unit.className = 'sr-only';
      unit.textContent = t.entries(total);
      count.appendChild(unit);
      chip.appendChild(document.createTextNode(' '));
      chip.appendChild(count);
    });

    const visibleIn = (scope) =>
      $$('.entry[data-area]', scope).filter((entry) => !entry.classList.contains('is-filtered')).length;

    function apply(area) {
      currentArea = area;
      const filtered = area !== 'all';

      chips.forEach((chip) => {
        chip.setAttribute('aria-pressed', String(chip.dataset.filter === area));
      });

      entries.forEach((entry) => {
        entry.classList.toggle('is-filtered', filtered && entry.dataset.area !== area);
      });

      // A group with nothing left hides altogether: Preprints and Journal
      // articles with their headings, the Patents and Software lists as lists
      // (so no empty list is left behind for assistive technology).
      groups.forEach((group) => group.classList.toggle('is-empty', visibleIn(group) === 0));

      sections.forEach((section) => {
        const empty = $('.filter-empty', section);
        const note = $('.filter-note', section);
        const count = visibleIn(section);
        if (empty) empty.hidden = count > 0;
        if (note) {
          $('[data-filter-name]', note).textContent = filtered ? shortNames[area] || '' : '';
          // An emptied section already says so and offers the reset: no second one.
          note.hidden = !filtered || count === 0;
        }
      });

      if (status) {
        status.textContent = filtered
          ? t.showing(visibleIn(document), entries.length, fullNames[area] || shortNames[area] || area)
          : t.showingAll(entries.length);
      }
    }

    chips.forEach((chip) => {
      chip.addEventListener('click', () => {
        const area = chip.dataset.filter;
        // Pressing the active area again clears the filter.
        apply(area === currentArea ? 'all' : area);
      });
    });

    $$('[data-filter-reset]').forEach((button) => {
      button.addEventListener('click', () => {
        const fromEmptyState = !!button.closest('.filter-empty');
        apply('all');
        // The empty-state message has just disappeared: keep keyboard focus somewhere sensible.
        if (fromEmptyState) $('[data-filter="all"]', filter).focus();
      });
    });

    // An in-page link must never land on an entry the filter is hiding.
    // Returns the target if it had to be revealed.
    function reveal(id) {
      if (!id || currentArea === 'all') return null;
      let target = null;
      try {
        target = document.getElementById(decodeURIComponent(id));
      } catch (error) {
        return null;
      }
      if (!target || !target.closest('.is-filtered, .is-empty')) return null;
      apply('all');
      return target;
    }

    // Clicks: reveal before the browser follows the link, so it can scroll there itself.
    document.addEventListener('click', (event) => {
      const link = event.target.closest('a[href^="#"]');
      if (link) reveal(link.getAttribute('href').slice(1));
    });

    // Back/forward or an edited URL: the jump has already happened, so scroll by hand.
    window.addEventListener('hashchange', () => {
      const target = reveal(window.location.hash.slice(1));
      if (target) target.scrollIntoView();
    });

    apply('all');
  }

  /* 5. Time at TSMC -------------------------------------------------------- */

  function initDuration() {
    $$('[data-since]').forEach((node) => {
      const match = /^(\d{4})-(\d{2})$/.exec(node.dataset.since || '');
      if (!match) return;

      const now = new Date();
      // Inclusive month count, on purpose: the first and the current month both
      // count, so Feb 2022 to Dec 2026 reads "4 yrs 11 mos". This matches the
      // owner's previous site and LinkedIn; do not "correct" it to elapsed months.
      const months =
        (now.getFullYear() - Number(match[1])) * 12 + (now.getMonth() + 1 - Number(match[2])) + 1;
      if (months < 1) return;

      const years = Math.floor(months / 12);
      const rest = months % 12;
      const parts = [];
      if (years) parts.push(t.years(years));
      if (rest) parts.push(t.months(rest));
      node.textContent = ` · ${parts.join(' ')}`;
    });
  }

  /* 6. Language switch ------------------------------------------------------
     Both pages use the same section and entry ids, so the link can take the
     reader to the same place: the address's #fragment if there is one, else
     the section the top bar marks as current. */

  function initLangSwitch() {
    const link = $('.lang-switch');
    if (!link) return;
    const base = link.getAttribute('href').split('#')[0];

    link.addEventListener('click', () => {
      const current = $('.nav__list a[aria-current]');
      const hash = window.location.hash || (current ? current.hash : '');
      link.setAttribute('href', base + hash);
    });
  }

  [initTheme, initMenu, initScrollSpy, initFilter, initDuration, initLangSwitch].forEach((init) => {
    try {
      init();
    } catch (error) {
      if (window.console && typeof console.error === 'function') console.error(error);
    }
  });

  // Reached only if this file was delivered whole and the engine could run it.
  // The inline script in index.html checks for "js-ready" once the document
  // has been parsed and removes "js" (the no-JavaScript layout) if it is missing.
  root.classList.add('js', 'js-ready');
})();
