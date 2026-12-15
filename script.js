/**
 * CMD site interactions: matrix rain, navigation, live status, and GN-Math games.
 * Game builds stay on the upstream CDN; this site only provides the launcher.
 */
(function () {
  'use strict';

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const matrixToggle = document.getElementById('matrix-toggle');
  const matrixToggleLabel = document.getElementById('matrix-toggle-label');
  let matrixMotionOverride = null;

  function isMatrixMotionEnabled() {
    return matrixMotionOverride === null ? !reducedMotion.matches : matrixMotionOverride;
  }

  function updateMatrixToggle() {
    if (!matrixToggle) return;
    const enabled = isMatrixMotionEnabled();
    matrixToggle.setAttribute('aria-pressed', String(enabled));
    matrixToggle.setAttribute('aria-label', enabled ? 'Pause falling character animation' : 'Enable falling character animation');
    if (matrixToggleLabel) matrixToggleLabel.textContent = enabled ? 'RAIN ON' : 'RAIN OFF';
  }

  // Falling character field
  const canvas = document.getElementById('matrix');
  const context = canvas && canvas.getContext('2d');
  const glyphs = Array.from(
    'アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン' +
    'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%&*+-=<>{}[]|/\\'
  );
  let canvasWidth = 0;
  let canvasHeight = 0;
  let pixelRatio = 1;
  let columnGap = 18;
  let streams = [];
  let frameHandle = 0;
  let lastFrameTime = 0;
  let resizeTimer = 0;
  const frameDelay = 42;

  function randomGlyph() {
    return glyphs[Math.floor(Math.random() * glyphs.length)];
  }

  function resizeMatrix() {
    if (!canvas || !context) return;

    pixelRatio = Math.min(window.devicePixelRatio || 1, 1.75);
    canvasWidth = window.innerWidth;
    canvasHeight = window.innerHeight;
    columnGap = Math.max(15, Math.min(22, Math.round(canvasWidth / 58)));
    canvas.width = Math.floor(canvasWidth * pixelRatio);
    canvas.height = Math.floor(canvasHeight * pixelRatio);
    canvas.style.width = canvasWidth + 'px';
    canvas.style.height = canvasHeight + 'px';
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

    const rows = Math.ceil(canvasHeight / columnGap);
    const columns = Math.ceil(canvasWidth / columnGap);
    streams = Array.from({ length: columns }, function () {
      const length = 6 + Math.floor(Math.random() * 12);
      return {
        y: Math.random() * (rows + length) - length,
        speed: 0.42 + Math.random() * 1.05,
        length: length,
        head: randomGlyph()
      };
    });

    if (!isMatrixMotionEnabled()) {
      drawStaticMatrix();
    } else {
      context.fillStyle = '#020704';
      context.fillRect(0, 0, canvasWidth, canvasHeight);
    }
  }

  function drawStaticMatrix() {
    if (!context) return;
    context.fillStyle = '#020704';
    context.fillRect(0, 0, canvasWidth, canvasHeight);
    context.font = columnGap + 'px "IBM Plex Mono", monospace';
    context.textBaseline = 'top';

    const columns = Math.ceil(canvasWidth / columnGap);
    const rows = Math.ceil(canvasHeight / columnGap);
    for (let column = 0; column < columns; column += 1) {
      for (let row = 0; row < rows; row += 1) {
        if (Math.random() > 0.17) continue;
        context.fillStyle = 'rgba(67, 255, 154, ' + (0.08 + Math.random() * 0.16).toFixed(2) + ')';
        context.fillText(randomGlyph(), column * columnGap, row * columnGap);
      }
    }
  }

  function drawMatrix(timestamp) {
    if (!context || !isMatrixMotionEnabled()) return;
    frameHandle = window.requestAnimationFrame(drawMatrix);
    if (document.hidden || timestamp - lastFrameTime < frameDelay) return;
    lastFrameTime = timestamp;

    context.fillStyle = 'rgba(2, 7, 4, 0.22)';
    context.fillRect(0, 0, canvasWidth, canvasHeight);
    context.font = columnGap + 'px "IBM Plex Mono", monospace';
    context.textBaseline = 'top';

    streams.forEach(function (stream, column) {
      const x = column * columnGap;
      stream.head = Math.random() > 0.3 ? stream.head : randomGlyph();

      for (let tail = stream.length; tail >= 0; tail -= 1) {
        const row = stream.y - tail;
        if (row < -1 || row > canvasHeight / columnGap + 1) continue;

        const fade = 1 - tail / (stream.length + 1);
        context.fillStyle = tail === 0
          ? '#d9ffe5'
          : 'rgba(45, 255, 132, ' + (fade * 0.68).toFixed(2) + ')';
        context.shadowBlur = tail === 0 ? 9 : 0;
        context.shadowColor = '#43ff9a';
        context.fillText(tail === 0 ? stream.head : randomGlyph(), x, row * columnGap);
      }

      context.shadowBlur = 0;
      stream.y += stream.speed;
      if (stream.y - stream.length > canvasHeight / columnGap) {
        stream.y = -Math.random() * (canvasHeight / columnGap) * 0.45;
        stream.speed = 0.42 + Math.random() * 1.05;
        stream.length = 6 + Math.floor(Math.random() * 12);
      }
    });
  }

  function startMatrix() {
    if (!context) return;
    window.cancelAnimationFrame(frameHandle);
    resizeMatrix();
    if (!isMatrixMotionEnabled()) {
      drawStaticMatrix();
      return;
    }
    lastFrameTime = 0;
    frameHandle = window.requestAnimationFrame(drawMatrix);
  }

  window.addEventListener('resize', function () {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(startMatrix, 120);
  }, { passive: true });

  function handleMotionPreferenceChange() {
    if (matrixMotionOverride !== null) return;
    updateMatrixToggle();
    startMatrix();
  }
  if (matrixToggle) {
    matrixToggle.addEventListener('click', function () {
      matrixMotionOverride = !isMatrixMotionEnabled();
      updateMatrixToggle();
      startMatrix();
    });
  }
  if (typeof reducedMotion.addEventListener === 'function') {
    reducedMotion.addEventListener('change', handleMotionPreferenceChange);
  } else if (typeof reducedMotion.addListener === 'function') {
    reducedMotion.addListener(handleMotionPreferenceChange);
  }
  updateMatrixToggle();
  startMatrix();

  // Typewriter tagline
  const typed = document.getElementById('typed');
  const phrases = [
    'booting up the good stuff...',
    'all systems go.',
    'press start on something new.'
  ];
  let phraseIndex = 0;
  let characterIndex = 0;
  let isDeleting = false;

  function typeNext() {
    if (!typed) return;
    if (reducedMotion.matches) {
      typed.textContent = phrases[0];
      return;
    }

    const phrase = phrases[phraseIndex];
    characterIndex += isDeleting ? -1 : 1;
    typed.textContent = phrase.slice(0, characterIndex);

    let delay = isDeleting ? 27 : 58 + Math.random() * 35;
    if (!isDeleting && characterIndex >= phrase.length) {
      isDeleting = true;
      delay = 1500;
    } else if (isDeleting && characterIndex <= 0) {
      isDeleting = false;
      phraseIndex = (phraseIndex + 1) % phrases.length;
      delay = 380;
    }
    window.setTimeout(typeNext, delay);
  }
  typeNext();

  // Clock and footer year
  function updateClock() {
    const clock = document.getElementById('clock');
    if (clock) {
      clock.textContent = new Intl.DateTimeFormat(undefined, {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
      }).format(new Date());
    }
    const year = document.getElementById('year');
    if (year) year.textContent = String(new Date().getFullYear());
  }
  updateClock();
  window.setInterval(updateClock, 1000);

  // Small-screen navigation
  const menuToggle = document.querySelector('.menu-toggle');
  const mainNav = document.getElementById('main-nav');

  function closeMenu() {
    if (!menuToggle || !mainNav) return;
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Open navigation');
    mainNav.classList.remove('is-open');
  }

  if (menuToggle && mainNav) {
    menuToggle.addEventListener('click', function () {
      const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
      menuToggle.setAttribute('aria-expanded', String(!isOpen));
      menuToggle.setAttribute('aria-label', isOpen ? 'Open navigation' : 'Close navigation');
      mainNav.classList.toggle('is-open', !isOpen);
    });
    mainNav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', closeMenu);
    });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') closeMenu();
    });
  }

  // Keep the active nav item in sync with the visible section
  const navLinks = Array.from(document.querySelectorAll('.nav-link[href^="#"]'));
  const navSections = navLinks
    .map(function (link) {
      return document.getElementById(link.getAttribute('href').slice(1));
    })
    .filter(Boolean);

  if ('IntersectionObserver' in window) {
    const sectionObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        navLinks.forEach(function (link) {
          const active = link.hash === '#' + entry.target.id;
          link.classList.toggle('active', active);
          if (active) link.setAttribute('aria-current', 'page');
          else link.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-34% 0px -56% 0px', threshold: 0 });
    navSections.forEach(function (section) { sectionObserver.observe(section); });
  }

  // GN-Math catalog: list source folders, but do not work around the blocked game CDN.
  const games = Array.isArray(window.CMD_GAMES) ? window.CMD_GAMES : [];
  const gameGrid = document.getElementById('game-grid');
  const gameCount = document.getElementById('game-count');
  const allCount = document.getElementById('filter-all-count');
  const searchInput = document.getElementById('game-search');
  const filterButtons = Array.from(document.querySelectorAll('.filter-button'));
  let activeFilter = 'all';

  function getGameType(game) {
    const tags = Array.isArray(game.special) ? game.special : [];
    if (tags.includes('emulator')) return 'EMULATOR';
    if (tags.includes('flash')) return 'FLASH';
    if (tags.includes('port')) return 'PORT';
    if (tags.includes('tools')) return 'TOOL';
    return 'ARCADE';
  }

  function makeGameCard(game, index) {
    const card = document.createElement('article');
    card.className = 'game-card';
    card.style.setProperty('--cover-hue', String((Number(game.id) * 47 + 118) % 360));

    const cover = document.createElement('div');
    cover.className = 'game-cover';
    const fallback = document.createElement('span');
    fallback.className = 'cover-fallback';
    fallback.textContent = String(game.name)
      .split(/\s+/)
      .map(function (word) { return word.charAt(0); })
      .join('')
      .slice(0, 3)
      .toUpperCase();
    cover.appendChild(fallback);

    const type = document.createElement('span');
    type.className = 'game-type';
    type.textContent = getGameType(game);
    cover.appendChild(type);

    const sourceLink = document.createElement('a');
    sourceLink.className = 'play-button';
    sourceLink.href = 'https://github.com/gn-math/assets/tree/main/' +
      encodeURIComponent(game.sourcePath || game.id);
    sourceLink.target = '_blank';
    sourceLink.rel = 'noopener noreferrer';
    sourceLink.setAttribute('aria-label', 'View the ' + game.name + ' source folder on GitHub');
    sourceLink.append('SOURCE ');
    const arrow = document.createElement('span');
    arrow.setAttribute('aria-hidden', 'true');
    arrow.textContent = '↗';
    sourceLink.appendChild(arrow);
    cover.appendChild(sourceLink);

    const meta = document.createElement('div');
    meta.className = 'game-meta';
    const details = document.createElement('div');
    details.style.minWidth = '0';
    const title = document.createElement('h3');
    title.className = 'game-title';
    title.textContent = game.name;
    const id = document.createElement('span');
    id.className = 'game-id';
    id.textContent = 'GN-MATH / ' + String(game.id).padStart(3, '0');
    details.append(title, id);

    const number = document.createElement('span');
    number.className = 'game-number';
    number.textContent = String(index + 1).padStart(2, '0');
    meta.append(details, number);
    card.append(cover, meta);
    return card;
  }

  function renderGames() {
    if (!gameGrid) return;
    const query = searchInput ? searchInput.value.trim().toLocaleLowerCase() : '';
    const visibleGames = games
      .filter(function (game) {
        const tags = Array.isArray(game.special) ? game.special : [];
        const matchesFilter = activeFilter === 'all' || tags.includes(activeFilter);
        const matchesSearch = !query || String(game.name).toLocaleLowerCase().includes(query);
        return matchesFilter && matchesSearch;
      })
      .sort(function (a, b) { return a.name.localeCompare(b.name); });

    gameGrid.replaceChildren();
    gameGrid.setAttribute('aria-busy', 'false');
    if (gameCount) gameCount.textContent = visibleGames.length + (visibleGames.length === 1 ? ' TITLE' : ' TITLES');

    if (visibleGames.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'games-empty';
      const heading = document.createElement('strong');
      heading.textContent = games.length ? 'No games found.' : 'The game list could not load.';
      const message = document.createElement('p');
      message.textContent = games.length
        ? 'Try another title or choose a different filter.'
        : 'Refresh the page or check the GN-Math source repository.';
      empty.append(heading, message);
      gameGrid.appendChild(empty);
      return;
    }

    visibleGames.forEach(function (game, index) {
      gameGrid.appendChild(makeGameCard(game, index));
    });
  }

  if (allCount) allCount.textContent = String(games.length);
  renderGames();

  filterButtons.forEach(function (button) {
    button.addEventListener('click', function () {
      activeFilter = button.dataset.filter || 'all';
      filterButtons.forEach(function (filter) {
        const selected = filter === button;
        filter.classList.toggle('is-active', selected);
        filter.setAttribute('aria-pressed', String(selected));
      });
      renderGames();
    });
  });
  if (searchInput) searchInput.addEventListener('input', renderGames);

  document.addEventListener('keydown', function (event) {
    if (event.key === '/' && searchInput && !event.ctrlKey && !event.metaKey && !event.altKey) {
      const target = event.target;
      if (target instanceof HTMLElement && /INPUT|TEXTAREA|SELECT/.test(target.tagName)) return;
      event.preventDefault();
      searchInput.focus();
    }
  });

})();
