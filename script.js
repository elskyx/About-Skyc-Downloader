const root = document.documentElement;
const toggle = document.querySelector('#theme-toggle');
function setTheme(dark) {
  root.dataset.theme = dark ? 'dark' : 'light';
  toggle.setAttribute('aria-pressed', String(dark));
  document.querySelector('#meta-theme-color').content = dark ? '#151513' : '#faf9f5';
}
setTheme(root.dataset.theme === 'dark');
toggle.onclick = () => {
  setTheme(root.dataset.theme !== 'dark');
  try { localStorage.setItem('skyc_landing_theme', root.dataset.theme); } catch {}
};

const menu = document.querySelector('#menu');
const trigger = document.querySelector('#nav-hamburger');
for (const link of document.querySelectorAll('#links a, .repo')) {
  menu.append(link.cloneNode(true));
}
trigger.onclick = () => menu.showModal();
menu.onclick = event => {
  if (event.target.closest('a')) menu.close();
};
matchMedia('(max-width: 1000px)').onchange = event => {
  if (!event.matches && menu.open) {
    menu.close();
    document.querySelector('#links a').focus();
  }
};

const motion = matchMedia('(prefers-reduced-motion: reduce)');
const navLinks = [...document.querySelectorAll('#links a, #menu a[href^="#"]')];
const sections = [...document.querySelectorAll('main section')];
const header = document.querySelector('.bar');
let activeSection;
function updateNav() {
  header.classList.toggle('scrolled', scrollY > 8);
  const line = header.offsetHeight + 48;
  const current = sections.find(section => {
    const rect = section.getBoundingClientRect();
    return rect.top <= line && rect.bottom > line;
  })?.id;
  if (current === activeSection) return;
  activeSection = current;
  for (const link of navLinks) {
    if (link.hash === '#' + current) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}
addEventListener('scroll', updateNav, { passive: true });
addEventListener('resize', updateNav);
updateNav();

// Keep both devices on the same view, even when a request is slow or interrupted.
const previewButtons = [...document.querySelectorAll('figcaption button')];
const devices = [...document.querySelectorAll('.screen button')];
const previewStatus = document.querySelector('#preview-status');
let pendingPreview = 0;
// The second view waits until the page has loaded, or until someone asks for it.
function loadPreview(image) {
  if (!image.dataset.src) return;
  image.src = image.dataset.src;
  delete image.dataset.src;
}
addEventListener('load', () => document.querySelectorAll('.screen img[data-src]').forEach(loadPreview));
async function selectPreview(index) {
  const request = ++pendingPreview;
  previewStatus.textContent = '';
  if (previewButtons[index].getAttribute('aria-pressed') === 'true') return;
  const images = devices.map(device => device.querySelectorAll('img')[index]);
  images.forEach(loadPreview);
  const loading = setTimeout(() => {
    if (request === pendingPreview) previewStatus.textContent = 'Loading preview…';
  }, 200);
  try {
    await Promise.all(images.map(image => {
      if (image.complete && !image.naturalWidth) image.src = image.src;
      return image.decode();
    }));
  } catch {
    if (request === pendingPreview) previewStatus.textContent = 'Preview unavailable. Select the view to retry.';
    return;
  } finally {
    clearTimeout(loading);
  }
  if (request !== pendingPreview) return;
  previewStatus.textContent = '';
  previewButtons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
  devices.forEach(device => {
    device.querySelectorAll('img').forEach((image, i) => {
      if (i === index) image.removeAttribute('aria-hidden');
      else image.setAttribute('aria-hidden', 'true');
    });
  });
}
previewButtons.forEach((button, index) => {
  button.onclick = () => selectPreview(index);
  button.onkeydown = event => {
    if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? 1 : 1 - index;
    previewButtons[next].focus();
    selectPreview(next);
  };
});

const viewer = document.querySelector('#viewer');
const zoom = document.querySelector('#zoom');
const enlarged = zoom.querySelector('img');
for (const button of devices) {
  button.onclick = () => {
    const image = button.querySelector('img:not([aria-hidden])');
    enlarged.src = image.src;
    enlarged.alt = image.alt;
    zoom.style.setProperty('--native', (image.naturalWidth || image.width) + 'px');
    document.querySelector('#preview-title').textContent = image.alt;
    zoom.setAttribute('aria-pressed', 'false');
    viewer.showModal();
  };
}
zoom.onclick = () => {
  const expand = zoom.getAttribute('aria-pressed') !== 'true';
  zoom.setAttribute('aria-pressed', String(expand));
  zoom.scrollLeft = (zoom.scrollWidth - zoom.clientWidth) / 2;
  zoom.scrollTop = 0;
};
for (const dialog of [viewer, menu]) {
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
}

const services = document.querySelector('.services');
const serviceWindow = services.querySelector('.service-window');
const serviceRow = services.querySelector('.service-row');
for (const name of ['YouTube', 'Instagram', 'TikTok', 'Spotify', 'Pinterest', 'Reddit']) {
  const item = Array.from(document.querySelectorAll('.platform-card')).find(card =>
    card.querySelector('summary').textContent.trim().startsWith(name));
  if (!item) continue;
  const link = document.createElement('a');
  item.id = name.toLowerCase();
  link.href = '#' + item.id;
  link.append(item.querySelector('svg').cloneNode(true), name);
  serviceRow.append(link);
}

// Two identical runs share the same timing, so the seam stays outside the viewport.
const repeat = serviceRow.cloneNode(true);
repeat.setAttribute('aria-hidden', 'true');
for (const link of repeat.querySelectorAll('a')) link.tabIndex = -1;
serviceWindow.append(repeat);
serviceWindow.onclick = event => {
  const link = event.target.closest('a');
  if (link) revealPlatform(document.getElementById(link.hash.slice(1)));
};
new IntersectionObserver(([entry]) => {
  services.classList.toggle('in-view', entry.isIntersecting);
}).observe(services);

const search = document.querySelector('#platformSearchInput');
const media = document.querySelector('.filters fieldset');
const reset = document.querySelector('#reset');
function clearFilters() {
  search.value = '';
  media.querySelector('input').checked = true;
  filterPlatforms();
}
function revealPlatform(item) {
  clearFilters();
  item.open = true;
}
reset.onclick = () => {
  clearFilters();
  search.focus();
};
function filterPlatforms() {
  let count = 0;
  const category = media.querySelector(':checked').value;
  const query = search.value.trim().toLowerCase();
  for (const item of document.querySelectorAll('.platform-card')) {
    item.hidden = !item.dataset.category.includes(category) ||
      !item.textContent.toLowerCase().includes(query);
    if (!item.hidden) count++;
  }
  reset.hidden = !category && !search.value;
  document.querySelector('#count').textContent = count
    ? count + (count === 1 ? ' platform' : ' platforms')
    : 'No matches. Try another name or media type.';
}
search.oninput = media.onchange = filterPlatforms;
filterPlatforms();
function openLinkedPlatform() {
  const target = document.getElementById(location.hash.slice(1));
  if (!target?.matches('.platform-card')) return;
  revealPlatform(target);
  target.scrollIntoView({ block: 'start' });
}
addEventListener('hashchange', openLinkedPlatform);
openLinkedPlatform();

// One answer open at a time, animated in both directions in every browser.
const questions = [...document.querySelectorAll('.faq-item')];
function setQuestion(item, open) {
  const answer = item.querySelector('.faq-answer');
  // Read the current size first, so a second click reverses from mid-way.
  const height = item.open ? answer.offsetHeight : 0;
  const opacity = item.open ? getComputedStyle(answer).opacity : 0;
  for (const animation of answer.getAnimations()) animation.cancel();
  item.classList.toggle('closing', !open);
  if (motion.matches) {
    item.classList.remove('closing');
    item.open = open;
    return;
  }
  item.open = true;
  const animation = answer.animate({
    height: [height + 'px', (open ? answer.offsetHeight : 0) + 'px'],
    opacity: [opacity, open ? 1 : 0]
  }, { duration: 260, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'forwards' });
  animation.onfinish = () => {
    item.open = open;
    item.classList.remove('closing');
    animation.cancel();
  };
}
for (const item of questions) {
  // Without this script, name="faq" keeps the group exclusive. It would also snap the old answer shut.
  item.removeAttribute('name');
  item.querySelector('summary').onclick = event => {
    event.preventDefault();
    const open = !item.open || item.classList.contains('closing');
    if (open) {
      for (const other of questions) {
        if (other !== item && other.open && !other.classList.contains('closing')) setQuestion(other, false);
      }
    }
    setQuestion(item, open);
  };
}

for (const button of document.querySelectorAll('#cli button')) {
  button.onclick = async () => {
    const status = document.querySelector('#cli [role=status]');
    try {
      await navigator.clipboard.writeText(button.previousElementSibling.textContent);
      status.classList.add('quiet');
      status.textContent = 'Command copied.';
      clearTimeout(button.resetTimer);
      button.textContent = 'Copied';
      button.resetTimer = setTimeout(() => {
        button.textContent = 'Copy';
        if (status.textContent === 'Command copied.') status.textContent = '';
      }, 1800);
    } catch {
      status.classList.remove('quiet');
      status.textContent = 'Select the command and copy it manually.';
    }
  };
}

// Switch all download links together, keeping the bundled release as fallback.
(async function syncDownloads() {
  try {
    const response = await fetch('https://api.github.com/repos/elskyx/Skyc-Downloader/releases/latest');
    if (!response.ok) return;
    const release = await response.json();
    if (!/^v[0-9]+[.][0-9]+[.][0-9]+$/.test(release.tag_name)) return;
    const version = release.tag_name.slice(1);
    const names = [
      'Skyc-v' + version + '.apk',
      'Skyc_' + version + '_x64-setup.exe',
      'Skyc_' + version + '_x64.msi'
    ];
    if (!names.every(name => release.assets.some(asset => asset.name === name))) return;
    for (const link of document.querySelectorAll('a[href*="/Skyc-Downloader/releases/download/"]')) {
      const file = names.find(name => name.endsWith(link.pathname.slice(link.pathname.lastIndexOf('.'))));
      link.href = 'https://github.com/elskyx/Skyc-Downloader/releases/download/' + release.tag_name + '/' + file;
    }
    document.querySelector('#release').textContent = 'Release notes · ' + release.tag_name;
  } catch {
    // Offline or rate-limited. Static links still work.
  }
})();

  (function initHalftoneFooter() {
    const root = document.getElementById('halftone-footer');
    const canvas = document.getElementById('hwf-canvas');
    if (!root || !canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const backToTopBtn = document.getElementById('hwf-back-to-top');
    if (backToTopBtn) {
      backToTopBtn.addEventListener('click', () => {
        document.querySelector('.brand').focus({ preventScroll: true });
        window.scrollTo({ top: 0 });
      });
    }

    let reduced = motion.matches;
    motion.addEventListener('change', () => {
      reduced = motion.matches;
      layout();
      wake();
    });
    let w = 0;
    let h = 0;
    let dpr = 1;
    let px = -1e5;
    let py = -1e5;
    let raf = 0;
    let visible = true;
    let awake = true;
    let ring = { x: 0, y: 0, t: -1 };
    let dots = new Float32Array(0);
    let count = 0;
    let grainTile = null;

    const wordmark = 'skyc';
    const dotGap = 6.5;
    const radius = 85;
    // Keep moving dots inside their own area below the wrapping footer links.
    root.append(canvas);
    root.style.height = 'auto';
    root.style.minHeight = '0';
    root.style.paddingBottom = '0';
    canvas.style.position = 'relative';
    canvas.style.marginTop = '12px';
    const grain = 0.45;
    const fontFamily = "'Plus Jakarta Sans', -apple-system, system-ui, sans-serif";
    const fontWeight = 900;
    const bgColor = '#0c0c0b';
    const ink = [250, 249, 245]; // #FAF9F5
    const warm = [217, 119, 87]; // #D97757 Terracotta

    function hwfRadius(coverage, gap) {
      const c = coverage < 0 ? 0 : coverage > 1 ? 1 : coverage;
      return Math.sqrt(c) * gap * 0.56;
    }

    function hwfStep(x, y, vx, vy, hx, hy, px, py, r) {
      const dx = x - px;
      const dy = y - py;
      const d2 = dx * dx + dy * dy;
      if (r > 0 && d2 < r * r) {
        const d = Math.sqrt(d2) + 0.001;
        const f = (1 - d / r) * 2.6;
        vx += (dx / d) * f;
        vy += (dy / d) * f;
      }
      vx = (vx + (hx - x) * 0.05) * 0.84;
      vy = (vy + (hy - y) * 0.05) * 0.84;
      return [x + vx, y + vy, vx, vy];
    }

    function hwfWarmth(x, y, hx, hy, span) {
      const d = Math.hypot(x - hx, y - hy);
      return span > 0 ? Math.min(1, d / span) : 0;
    }

    function layout() {
      const mask = document.createElement('canvas');
      const m = mask.getContext('2d', { willReadFrequently: true });
      if (!m) return;

      w = Math.max(1, root.clientWidth);
      m.font = fontWeight + ' 100px ' + fontFamily;
      const fit = Math.min(450, w * 82 / m.measureText(wordmark).width);
      const font = fontWeight + ' ' + fit + 'px ' + fontFamily;
      m.font = font;
      const box = m.measureText(wordmark);
      const ascent = box.actualBoundingBoxAscent || fit * 0.75;
      const descent = box.actualBoundingBoxDescent || fit * 0.25;
      const inset = 12;
      h = Math.ceil(inset + (ascent + descent) * 0.65);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.style.height = h + 'px';
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      mask.width = w;
      mask.height = h;
      m.font = font;
      m.fillText(wordmark, (w - box.width) / 2, inset + ascent);
      const img = m.getImageData(0, 0, w, h).data;

      const gap = Math.max(3, dotGap);
      const cols = Math.ceil(w / gap);
      const rows = Math.ceil(h / gap);
      const tmp = [];

      for (let gy = 0; gy < rows; gy++) {
        for (let gx = 0; gx < cols; gx++) {
          let sum = 0;
          for (let sy = 0; sy < 3; sy++) {
            for (let sx = 0; sx < 3; sx++) {
              const x = Math.min(w - 1, Math.floor(gx * gap + ((sx + 0.5) * gap) / 3));
              const y = Math.min(h - 1, Math.floor(gy * gap + ((sy + 0.5) * gap) / 3));
              sum += img[(y * w + x) * 4 + 3];
            }
          }
          const cov = sum / (9 * 255);
          if (cov < 0.06) continue;
          const hx = gx * gap + gap / 2;
          const hy = gy * gap + gap / 2;
          tmp.push(hx, hy, 0, 0, hx, hy, hwfRadius(cov, gap));
        }
      }
      dots = new Float32Array(tmp);
      count = tmp.length / 7;

      // Print grain tile
      grainTile = document.createElement('canvas');
      grainTile.width = 256;
      grainTile.height = 256;
      const g = grainTile.getContext('2d');
      if (g) {
        const id = g.createImageData(256, 256);
        for (let i = 0; i < id.data.length; i += 4) {
          const v = Math.random() * 255;
          id.data[i] = id.data[i + 1] = id.data[i + 2] = v;
          id.data[i + 3] = Math.random() < 0.5 ? 0 : 255;
        }
        g.putImageData(id, 0, 0);
      }
      awake = true;
    }

    function draw(now) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = bgColor;
      ctx.fillRect(0, 0, w, h);

      const r = !reduced ? radius : 0;
      const ringAge = ring.t < 0 ? 1e9 : now - ring.t;
      const ringR = ringAge * 0.9;
      let moving = false;

      for (let i = 0; i < count; i++) {
        const j = i * 7;
        let x = dots[j];
        let y = dots[j + 1];
        let vx = dots[j + 2];
        let vy = dots[j + 3];
        const hx = dots[j + 4];
        const hy = dots[j + 5];

        if (!reduced) {
          if (ringAge < 900) {
            const dx = hx - ring.x;
            const dy = hy - ring.y;
            const d = Math.sqrt(dx * dx + dy * dy) + 0.001;
            const band = 1 - Math.min(1, Math.abs(d - ringR) / 26);
            if (band > 0) {
              const f = band * 3.2 * (1 - ringAge / 900);
              vx += (dx / d) * f;
              vy += (dy / d) * f;
            }
          }
          const s = hwfStep(x, y, vx, vy, hx, hy, px, py, r);
          x = s[0];
          y = s[1];
          vx = s[2];
          vy = s[3];
          if (Math.abs(vx) + Math.abs(vy) > 0.02 || Math.abs(x - hx) + Math.abs(y - hy) > 0.05) {
            moving = true;
          } else {
            x = hx;
            y = hy;
            vx = 0;
            vy = 0;
          }
          dots[j] = x;
          dots[j + 1] = y;
          dots[j + 2] = vx;
          dots[j + 3] = vy;
        }

        const k = hwfWarmth(x, y, hx, hy, 28);
        ctx.fillStyle = k > 0.02
          ? 'rgb(' +
            Math.round(ink[0] + (warm[0] - ink[0]) * k) + ',' +
            Math.round(ink[1] + (warm[1] - ink[1]) * k) + ',' +
            Math.round(ink[2] + (warm[2] - ink[2]) * k) + ')'
          : '#FAF9F5';
        ctx.beginPath();
        ctx.arc(x, y, dots[j + 6], 0, 6.2832);
        ctx.fill();
      }

      if (grainTile && grain > 0) {
        ctx.globalAlpha = Math.min(1, grain) * 0.09;
        ctx.globalCompositeOperation = 'overlay';
        const pattern = ctx.createPattern(grainTile, 'repeat');
        if (pattern) {
          ctx.fillStyle = pattern;
          ctx.fillRect(0, 0, w, h);
        }
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-over';
      }

      awake = moving || ringAge < 900 || px > -1e4;
    }

    function loop(now) {
      raf = 0;
      if (!visible) return;
      draw(now);
      if (awake) raf = requestAnimationFrame(loop);
    }

    function wake() {
      awake = true;
      if (!raf && visible) raf = requestAnimationFrame(loop);
    }

    function toLocal(e) {
      const b = canvas.getBoundingClientRect();
      return [e.clientX - b.left, e.clientY - b.top];
    }

    root.addEventListener('pointermove', (e) => {
      if (reduced) return;
      const p = toLocal(e);
      px = p[0];
      py = p[1];
      wake();
    });

    root.addEventListener('pointerleave', () => {
      px = -1e5;
      py = -1e5;
      wake();
    });

    root.addEventListener('pointerdown', (e) => {
      if (reduced) return;
      if (e.target && e.target.closest('a, button')) return;
      const p = toLocal(e);
      ring = { x: p[0], y: p[1], t: performance.now() };
      wake();
    });

    const ro = new ResizeObserver(() => {
      layout();
      wake();
    });
    ro.observe(root);

    const io = new IntersectionObserver((entries) => {
      visible = entries[0] ? entries[0].isIntersecting : true;
      if (visible) wake();
    });
    io.observe(root);

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        layout();
        wake();
      });
    }

    layout();
    draw(performance.now());
    wake();
  })();

// A slow travelling ripple in the same halftone pattern as the footer.
const wave = document.querySelector('#wave');
const waveContext = wave.getContext('2d');
let waveWidth = 0;
let waveHeight = 0;
let waveVisible = false;
let waveFrame = 0;
let lastPaint = 0;
let phase = 0;

function drawWave() {
  const ctx = waveContext;
  const w = waveWidth;
  const h = waveHeight;
  const gap = w < 700 ? 6 : 8;
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = '#df7953';
  // Batch each row into a single fill, keeping the dot spacing constant.
  for (let row = 1; row < 37; row++) {
    const t = row / 37;
    const radius = gap * (.09 + .09 * t);
    const offset = t * 1.9 + .44 * Math.sin(phase + t * 2);
    ctx.globalAlpha = Math.sin(Math.PI * t) * .78;
    ctx.beginPath();
    for (let x = 0; x < w; x += gap) {
      const u = x / w;
      const ripple = .065 * Math.sin(phase * 1.5 - u * 10 + t);
      const y = h * (.48 + .22 * Math.sin(u * 10.5 + offset - 2.7) + .39 * (t - .5) + ripple);
      ctx.moveTo(x + radius, y);
      ctx.arc(x, y, radius, 0, Math.PI * 2);
    }
    ctx.fill();
  }
}

function animateWave(now) {
  if (!lastPaint || now - lastPaint >= 1000 / 30 - 1) {
    if (lastPaint) phase += Math.min(80, now - lastPaint) * .00055;
    lastPaint = now;
    drawWave();
  }
  waveFrame = requestAnimationFrame(animateWave);
}

function syncWave() {
  cancelAnimationFrame(waveFrame);
  lastPaint = 0;
  if (waveVisible && !document.hidden && !motion.matches) {
    waveFrame = requestAnimationFrame(animateWave);
  }
}

new ResizeObserver(() => {
  waveWidth = wave.clientWidth;
  waveHeight = wave.clientHeight;
  const scale = Math.min(devicePixelRatio, 1.5);
  wave.width = waveWidth * scale;
  wave.height = waveHeight * scale;
  waveContext.scale(scale, scale);
  drawWave();
}).observe(wave);
new IntersectionObserver(([entry]) => {
  waveVisible = entry.isIntersecting;
  syncWave();
}).observe(wave);
document.addEventListener('visibilitychange', syncWave);
motion.addEventListener('change', syncWave);
