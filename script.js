/**
 * CMD landing page effects:
 * - Falling "hacker" characters (matrix rain) on canvas
 * - Typewriter tagline
 * - Live clock
 */

(function () {
  'use strict';

  // -----------------------------
  // Matrix rain
  // -----------------------------
  const canvas = document.getElementById('matrix');
  const ctx = canvas.getContext('2d');

  // Character set: katakana + latin + digits + symbols
  const chars =
    'アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン' +
    'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%&*+-=<>{}[]|/\\';
  const charArray = chars.split('');

  const fontSize = 16;
  let columns = 0;
  let drops = [];
  let width = 0;
  let height = 0;
  let dpr = 1;
  let lastFrame = 0;
  const frameInterval = 50; // ms between frames (~20fps) for a classic feel

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    columns = Math.floor(width / fontSize);
    drops = new Array(columns);
    for (let i = 0; i < columns; i++) {
      // Start at random positions so the screen is filled from the start
      drops[i] = Math.random() * -100;
    }
  }

  function draw(timestamp) {
    if (prefersReducedMotion()) {
      drawStatic();
      return;
    }

    requestAnimationFrame(draw);

    if (timestamp - lastFrame < frameInterval) return;
    lastFrame = timestamp;

    // Semi-transparent black to create the fading trail
    ctx.fillStyle = 'rgba(2, 5, 2, 0.08)';
    ctx.fillRect(0, 0, width, height);

    ctx.font = fontSize + 'px "Share Tech Mono", monospace';
    ctx.textBaseline = 'top';

    for (let i = 0; i < drops.length; i++) {
      const text = charArray[Math.floor(Math.random() * charArray.length)];
      const x = i * fontSize;
      const y = drops[i] * fontSize;

      // Lead character is brighter
      const isHead = Math.random() > 0.975;
      if (isHead) {
        ctx.fillStyle = '#caffdf';
        ctx.shadowColor = '#00ff66';
        ctx.shadowBlur = 12;
      } else {
        // Vary green brightness for depth
        const alpha = 0.35 + Math.random() * 0.65;
        ctx.fillStyle = 'rgba(0, 255, 102, ' + alpha.toFixed(2) + ')';
        ctx.shadowBlur = 0;
      }

      ctx.fillText(text, x, y);
      ctx.shadowBlur = 0;

      // Reset drop to top randomly after it passes the bottom
      if (y > height && Math.random() > 0.975) {
        drops[i] = 0;
      }

      drops[i]++;
    }
  }

  function drawStatic() {
    // For reduced-motion: draw a single static frame of faint characters
    ctx.fillStyle = '#020502';
    ctx.fillRect(0, 0, width, height);
    ctx.font = fontSize + 'px "Share Tech Mono", monospace';
    ctx.textBaseline = 'top';
    for (let i = 0; i < columns; i++) {
      const colHeight = Math.floor((height / fontSize) * (0.3 + Math.random() * 0.7));
      for (let j = 0; j < colHeight; j++) {
        const text = charArray[Math.floor(Math.random() * charArray.length)];
        const alpha = 0.06 + Math.random() * 0.2;
        ctx.fillStyle = 'rgba(0, 255, 102, ' + alpha.toFixed(2) + ')';
        ctx.fillText(text, i * fontSize, j * fontSize);
      }
    }
  }

  function prefersReducedMotion() {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  // -----------------------------
  // Typewriter
  // -----------------------------
  const phrases = [
    'initialize the signal...',
    'access granted.',
    'welcome to the command line.',
    'run the future.'
  ];

  const typedEl = document.getElementById('typed');
  let phraseIndex = 0;
  let charIndex = 0;
  let deleting = false;
  let hold = 0;

  function type() {
    if (!typedEl) return;
    if (prefersReducedMotion()) {
      typedEl.textContent = phrases[0];
      return;
    }

    const current = phrases[phraseIndex];

    if (hold > 0) {
      hold--;
      setTimeout(type, 100);
      return;
    }

    if (!deleting) {
      charIndex++;
      typedEl.textContent = current.slice(0, charIndex);
      if (charIndex === current.length) {
        deleting = true;
        hold = 18; // pause at end of phrase
      }
      setTimeout(type, 55 + Math.random() * 40);
    } else {
      charIndex--;
      typedEl.textContent = current.slice(0, charIndex);
      if (charIndex === 0) {
        deleting = false;
        phraseIndex = (phraseIndex + 1) % phrases.length;
        hold = 6;
      }
      setTimeout(type, 28);
    }
  }

  // -----------------------------
  // Clock
  // -----------------------------
  function updateClock() {
    const el = document.getElementById('clock');
    if (!el) return;
    const now = new Date();
    const pad = function (n) { return String(n).padStart(2, '0'); };
    el.textContent = pad(now.getHours()) + ':' + pad(now.getMinutes()) + ':' + pad(now.getSeconds());
  }

  // -----------------------------
  // Footer year
  // -----------------------------
  function setYear() {
    const el = document.getElementById('year');
    if (el) el.textContent = String(new Date().getFullYear());
  }

  // -----------------------------
  // Active nav link on scroll
  // -----------------------------
  function setupNavHighlight() {
    const links = Array.from(document.querySelectorAll('.nav-link[href^="#"]'));
    const sections = links
      .map(function (link) {
        const id = link.getAttribute('href').slice(1);
        const section = document.getElementById(id);
        return section ? { link: link, section: section } : null;
      })
      .filter(Boolean);

    function onScroll() {
      let current = sections[0];
      const offset = window.innerHeight * 0.35;
      for (let i = 0; i < sections.length; i++) {
        const rect = sections[i].section.getBoundingClientRect();
        if (rect.top <= offset) current = sections[i];
      }
      sections.forEach(function (s) {
        s.link.classList.toggle('active', s === current);
      });
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  // -----------------------------
  // Init
  // -----------------------------
  function init() {
    resize();
    window.addEventListener('resize', function () {
      // debounce resize
      clearTimeout(init._resizeTimer);
      init._resizeTimer = setTimeout(resize, 100);
    });

    requestAnimationFrame(draw);
    type();
    updateClock();
    setInterval(updateClock, 1000);
    setYear();
    setupNavHighlight();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
