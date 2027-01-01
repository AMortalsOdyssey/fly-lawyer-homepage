(() => {
  'use strict';

  const html = document.documentElement;
  if (!html.getAttribute('data-rv-mode')) {
    html.setAttribute('data-rv-mode', 'diff');
  }

  const STORAGE_KEY = 'fly_preview_rv_mode';
  const savedMode = (() => {
    try { return sessionStorage.getItem(STORAGE_KEY); } catch { return null; }
  })();

  function setMode(mode, persist = true) {
    if (!['diff', 'after', 'before'].includes(mode)) mode = 'diff';
    html.setAttribute('data-rv-mode', mode);
    document.querySelectorAll('.rv-mode-btn').forEach((btn) => {
      const active = btn.dataset.mode === mode;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
    if (persist) {
      try { sessionStorage.setItem(STORAGE_KEY, mode); } catch {}
    }
  }

  // Collect change anchors on current page
  const changes = Array.from(document.querySelectorAll('[data-rv-chg]'));
  let curIdx = -1;

  const sel = document.getElementById('rv-jump-select');
  const countEl = document.getElementById('rv-count');
  const prevBtn = document.getElementById('rv-prev');
  const nextBtn = document.getElementById('rv-next');

  if (countEl) {
    countEl.textContent = changes.length ? `共 ${changes.length} 处改动` : '无正文改动（见源码抽屉）';
  }

  if (sel) {
    sel.innerHTML = '';
    const ph = document.createElement('option');
    ph.value = '';
    ph.textContent = changes.length ? `跳转到改动位置 (${changes.length})` : '本页无正文红绿块';
    sel.appendChild(ph);
    changes.forEach((el, idx) => {
      const opt = document.createElement('option');
      opt.value = String(idx);
      const code = el.dataset.rvCode || '';
      const label = el.dataset.rvLabel || `改动 #${idx + 1}`;
      opt.textContent = `${idx + 1}. [${code}] ${label}`;
      sel.appendChild(opt);
    });
    sel.addEventListener('change', () => {
      if (sel.value !== '') focusChange(Number(sel.value));
    });
  }

  function pulseEl(el) {
    if (!el) return;
    document.querySelectorAll('.rv-pulse').forEach((x) => x.classList.remove('rv-pulse'));
    void el.offsetWidth;
    el.classList.add('rv-pulse');
    setTimeout(() => el.classList.remove('rv-pulse'), 2400);
  }

  function scrollToTarget(el) {
    if (!el) return;
    const bar = document.querySelector('.rv-bar');
    const header = document.querySelector('.site-header');
    const offset = (bar ? bar.getBoundingClientRect().height : 52)
      + (header && getComputedStyle(header).position !== 'static' ? header.getBoundingClientRect().height : 0)
      + 22;
    const top = Math.max(0, window.scrollY + el.getBoundingClientRect().top - offset);
    window.scrollTo({ top, behavior: 'smooth' });
  }

  function revealIfHidden(el) {
    let node = el;
    while (node && node !== document.body) {
      if (node.hasAttribute && node.hasAttribute('hidden')) {
        node.removeAttribute('hidden');
      }
      if (node.classList && node.classList.contains('filtered-out')) {
        node.classList.remove('filtered-out');
      }
      node = node.parentElement;
    }
  }

  function focusChange(idx) {
    if (!changes.length) return;
    curIdx = ((idx % changes.length) + changes.length) % changes.length;
    const el = changes[curIdx];
    revealIfHidden(el);
    if (html.getAttribute('data-rv-mode') === 'after' && !el.querySelector('.rv-new')) {
      setMode('diff', false);
    }
    if (sel) sel.value = String(curIdx);
    scrollToTarget(el);
    pulseEl(el);
  }

  if (prevBtn) {
    prevBtn.disabled = changes.length === 0;
    prevBtn.addEventListener('click', () => {
      if (html.getAttribute('data-rv-mode') !== 'diff') setMode('diff');
      focusChange(curIdx <= 0 ? changes.length - 1 : curIdx - 1);
    });
  }
  if (nextBtn) {
    nextBtn.disabled = changes.length === 0;
    nextBtn.addEventListener('click', () => {
      if (html.getAttribute('data-rv-mode') !== 'diff') setMode('diff');
      focusChange(curIdx + 1);
    });
  }

  // Mode buttons
  document.querySelectorAll('.rv-mode-btn').forEach((btn) => {
    btn.addEventListener('click', () => setMode(btn.dataset.mode || 'diff'));
  });

  // Source drawer
  const drawer = document.getElementById('rv-drawer');
  const drawerToggle = document.getElementById('rv-drawer-toggle');
  const drawerClose = document.getElementById('rv-drawer-close');

  function toggleDrawer(open) {
    if (!drawer) return;
    const shouldOpen = typeof open === 'boolean' ? open : !drawer.classList.contains('is-open');
    drawer.classList.toggle('is-open', shouldOpen);
    drawer.setAttribute('aria-hidden', shouldOpen ? 'false' : 'true');
    if (drawerToggle) drawerToggle.setAttribute('aria-expanded', shouldOpen ? 'true' : 'false');
  }
  if (drawerToggle) drawerToggle.addEventListener('click', () => toggleDrawer());
  if (drawerClose) drawerClose.addEventListener('click', () => toggleDrawer(false));

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && drawer && drawer.classList.contains('is-open')) {
      toggleDrawer(false);
    }
  });

  // Copy buttons
  document.querySelectorAll('[data-rv-copy]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('data-rv-copy');
      const target = targetId ? document.getElementById(targetId) : null;
      const text = target ? (target.textContent || target.innerText || '').trim() : '';
      if (!text) return;
      const done = () => {
        const orig = btn.dataset.origLabel || btn.textContent;
        btn.dataset.origLabel = orig;
        btn.textContent = '已复制 ✓';
        btn.classList.add('is-copied');
        setTimeout(() => {
          btn.textContent = orig;
          btn.classList.remove('is-copied');
        }, 1600);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done).catch(() => fallbackCopy(text, done));
      } else {
        fallbackCopy(text, done);
      }
    });
  });

  function fallbackCopy(text, done) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); done(); } catch {}
    ta.remove();
  }

  // Filter bar fix: ensure Astro's data-filter-control still matches cleanly if present
  // (The original inline script handles filter-bar buttons automatically.)

  // Handle hash routing (#chg-XXX or #tech-SEO-X)
  function handleHash(isInitial = false) {
    const rawHash = decodeURIComponent((location.hash || '').replace(/^#/, ''));
    if (!rawHash) {
      if (isInitial && savedMode) setMode(savedMode, false);
      return;
    }
    if (rawHash.startsWith('tech-')) {
      setMode('diff', false);
      toggleDrawer(true);
      const t = document.getElementById(rawHash);
      if (t) {
        setTimeout(() => {
          t.scrollIntoView({ behavior: 'smooth', block: 'start' });
          pulseEl(t);
        }, 80);
      }
      return;
    }
    // Match exact id or first data-rv-code matching suffix after chg-
    let target = document.getElementById(rawHash);
    if (!target && rawHash.startsWith('chg-')) {
      const code = rawHash.slice(4);
      target = changes.find((el) => el.dataset.rvCode === code)
        || changes.find((el) => (el.dataset.rvCode || '').startsWith(code));
    }
    if (target) {
      revealIfHidden(target);
      setMode('diff', false);
      const idx = changes.indexOf(target);
      if (idx !== -1) {
        curIdx = idx;
        if (sel) sel.value = String(idx);
      }
      setTimeout(() => {
        revealIfHidden(target);
        scrollToTarget(target);
        pulseEl(target);
      }, isInitial ? 120 : 40);
    }
  }

  window.addEventListener('hashchange', () => handleHash(false));
  // Always ensure [data-reveal] elements are visible immediately even without scroll observer firing
  document.querySelectorAll('[data-reveal]').forEach((el) => el.classList.add('is-visible'));
  handleHash(true);
})();
