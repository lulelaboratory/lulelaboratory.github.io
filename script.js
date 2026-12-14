/* lulelaboratory.github.io — progressive enhancement only.
   Everything on the page is readable and reachable without this file.

   1. Theme toggle (manual choice saved in localStorage)
   2. Section menu on small screens
   3. Active-section highlight in the top bar
   4. Area filter for publications, patents and software
   5. Time at TSMC, computed from the start date */

(() => {
  'use strict';

  const root = document.documentElement;
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));

  /* 1. Theme toggle ------------------------------------------------------- */

  function initTheme() {
    const button = $('.theme-toggle');
    if (!button) return;

    const systemDark = window.matchMedia('(prefers-color-scheme: dark)');
    const themeMetas = $$('meta[name="theme-color"]').map((meta) => ({
      meta,
      initial: meta.getAttribute('content'),
    }));

    const current = () => {
      const forced = root.getAttribute('data-theme');
      if (forced === 'light' || forced === 'dark') return forced;
      return systemDark.matches ? 'dark' : 'light';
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

    systemDark.addEventListener('change', sync);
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
    const entries = $$('[data-area]');
    if (!filter || !entries.length) return;

    const chips = $$('[data-filter]', filter);
    const status = $('.filter__status', filter);
    const groups = $$('[data-filter-group]');
    const sections = $$('[data-filter-section]');
    let currentArea = 'all';

    const visibleIn = (scope) =>
      $$('[data-area]', scope).filter((entry) => !entry.classList.contains('is-filtered')).length;

    function apply(area) {
      currentArea = area;
      const filtered = area !== 'all';
      let label = '';

      chips.forEach((chip) => {
        const on = chip.dataset.filter === area;
        chip.setAttribute('aria-pressed', String(on));
        if (on) label = chip.textContent.trim();
      });

      entries.forEach((entry) => {
        entry.classList.toggle('is-filtered', filtered && entry.dataset.area !== area);
      });

      // A group (Preprints, Journal articles) with nothing left hides with its heading.
      groups.forEach((group) => group.classList.toggle('is-empty', visibleIn(group) === 0));

      sections.forEach((section) => {
        const empty = $('.filter-empty', section);
        const note = $('.filter-note', section);
        if (empty) empty.hidden = visibleIn(section) > 0;
        if (note) {
          $('[data-filter-name]', note).textContent = label;
          note.hidden = !filtered;
        }
      });

      status.textContent = filtered
        ? `Showing ${visibleIn(document)} of ${entries.length} entries`
        : '';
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
      // Counted as on a CV: the first and the current month are both included.
      const months =
        (now.getFullYear() - Number(match[1])) * 12 + (now.getMonth() + 1 - Number(match[2])) + 1;
      if (months < 1) return;

      const years = Math.floor(months / 12);
      const rest = months % 12;
      const parts = [];
      if (years) parts.push(`${years} ${years === 1 ? 'yr' : 'yrs'}`);
      if (rest) parts.push(`${rest} ${rest === 1 ? 'mo' : 'mos'}`);
      node.textContent = ` · ${parts.join(' ')}`;
    });
  }

  initTheme();
  initMenu();
  initScrollSpy();
  initFilter();
  initDuration();
})();
