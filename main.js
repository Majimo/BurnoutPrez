import Reveal from './node_modules/reveal.js/dist/reveal.esm.js';
import RevealHighlight from './node_modules/reveal.js/plugin/highlight/highlight.esm.js';
import RevealNotes from './node_modules/reveal.js/plugin/notes/notes.esm.js';

/* ─────────────────────────────────────────────────
 * 🎨 THÈME — mettre à true pour le mode projecteur
 *
 *   false → styles.css   (dark, "Error Log Aesthetics")
 *   true  → light.css    (clair, projecteur-safe)
 * ───────────────────────────────────────────────── */
const IS_LIGHT_STYLE = true;

(function applyTheme() {
  if (!IS_LIGHT_STYLE) return;

  // Swap feuille de style principale
  const mainLink = document.querySelector('link[href="styles.css"]');
  if (mainLink) mainLink.href = 'light.css';

  // Swap syntaxe highlight (github-dark → github)
  const hlLink = document.querySelector('link[href*="github-dark"]');
  if (hlLink) hlLink.href = hlLink.href.replace('github-dark.css', 'github.css');
})();

/* ─────────────────────────────────────────────────
 * JavaDoc décoratif pour les slides section-divider
 * ───────────────────────────────────────────────── */
const JD_DEFAULTS = {
  'part-1': { tag: '@throws',  val: 'BrouillardQuotidienException' },
  'part-2': { tag: '@throws',  val: 'CerveauSurchargeException' },
  'part-3': { tag: '@throws',  val: 'SystemCrashFatalException' },
  'part-4': { tag: '@returns', val: 'LeviersConcrets[]' },
  'part-5': { tag: '@returns', val: 'RapportTravail reprogrammé' },
};

function injectJdBlocks() {
  document.querySelectorAll('.reveal .slides section.section-divider').forEach(section => {
    if (section.querySelector('.jd-block')) return;
    const partClass = Object.keys(JD_DEFAULTS).find(c => section.classList.contains(c));
    const defaults  = JD_DEFAULTS[partClass] || { tag: '@param', val: 'unknown' };
    const tag = section.dataset.jdTag || defaults.tag;
    const val = section.dataset.jdVal || defaults.val;
    const block = document.createElement('div');
    block.className = 'jd-block';
    block.innerHTML =
      `<span class="jd-open">/**</span><br>` +
      `&nbsp;<span class="jd-tag">${tag}</span> <span class="jd-val">${val}</span><br>` +
      `<span class="jd-close"> */</span>`;
    section.appendChild(block);
  });
}

function injectSectionNums() {
  const DARK_COLORS  = { '01':'#f59f0b6d','02':'#f871716d','03':'#f87171ad','04':'#60a5fa6d','05':'#4ade806d' };
  const LIGHT_COLORS = { '01':'#c2800a55','02':'#dc262655','03':'#dc262685','04':'#2563eb55','05':'#16a34a55' };
  const palette = IS_LIGHT_STYLE ? LIGHT_COLORS : DARK_COLORS;

  document.querySelectorAll('.reveal .slides section.section-divider').forEach(section => {
    if (section.querySelector('.section-num')) return;
    const partClass = Object.keys(JD_DEFAULTS).find(c => section.classList.contains(c));
    if (!partClass) return;
    const num = partClass.replace('part-', '').padStart(2, '0');
    const el  = document.createElement('div');
    el.className   = 'section-num';
    el.style.color = palette[num];
    el.textContent = num;
    section.appendChild(el);
  });
}

/* ─────────────────────────────────────────────────
 * Notes synchronisées avec les fragments
 *
 * Usage dans l'aside :
 *
 *   <!-- intro : affichée dès l'arrivée sur la slide, avant tout fragment -->
 *   <div class="notes-fragment" data-fragment-index="-1">
 *     Contexte général, comment introduire la slide...
 *   </div>
 *
 *   <!-- une div par fragment, index = celui du .fragment HTML correspondant -->
 *   <div class="notes-fragment" data-fragment-index="0">
 *     Notes pour le premier fragment...
 *   </div>
 *   <div class="notes-fragment" data-fragment-index="1">
 *     Notes pour le deuxième fragment...
 *   </div>
 *
 * Comportement :
 *   - Arrivée slide  → affiche index -1 (intro)
 *   - fragmentshown  → affiche le bloc à l'index du fragment
 *   - fragmenthidden → revient au bloc précédent (index - 1)
 *
 * Les slides sans .notes-fragment ne sont pas affectées.
 * ───────────────────────────────────────────────── */
function syncFragmentNotes(slide, activeIndex) {
  const blocks = slide.querySelectorAll('aside.notes .notes-fragment');
  if (!blocks.length) return;
  blocks.forEach(block => {
    const idx = parseInt(block.dataset.fragmentIndex ?? '-99', 10);
    block.style.display = (idx === activeIndex) ? '' : 'none';
  });
}

function initFragmentNotes(slide) {
  const blocks = slide.querySelectorAll('aside.notes .notes-fragment');
  if (!blocks.length) return;
  blocks.forEach(block => { block.style.display = 'none'; });
  const intro = slide.querySelector('aside.notes .notes-fragment[data-fragment-index="-1"]');
  if (intro) intro.style.display = '';
}

/* ─────────────────────────────────────────────────
 * Chart.js (dark theme)
 * ───────────────────────────────────────────────── */
function renderIvyChart() {
  const ctx = document.getElementById('ivyBenchmarkChart');
  if (!ctx || window.ivyChartRendered) return;
  new Chart(ctx.getContext('2d'), {
    type: 'bar',
    data: {
      labels: ['Main Bundle Size (KB)', 'Initial Load Time (ms)'],
      datasets: [
        { label: 'View Engine', backgroundColor: 'rgba(248,113,113,0.7)', data: [720, 850] },
        { label: 'Ivy',         backgroundColor: 'rgba(74,222,128,0.7)',  data: [540, 620] },
      ],
    },
    options: {
      responsive: false,
      maintainAspectRatio: false,
      scales: {
        y: { beginAtZero: true, ticks: { color: '#7b82a8' }, grid: { color: 'rgba(255,255,255,0.05)' } },
        x: { ticks: { color: '#7b82a8' }, grid: { color: 'rgba(255,255,255,0.05)' } },
      },
      plugins: { legend: { position: 'bottom', labels: { color: '#e2e4f0' } } },
    },
  });
  window.ivyChartRendered = true;
}

/* ─────────────────────────────────────────────────
 * Reveal init
 * ───────────────────────────────────────────────── */
let deck = new Reveal({ plugins: [RevealHighlight, RevealNotes] });

deck.initialize({
  width:       1920,
  height:      974,
  minScale:    0.5,
  maxScale:    0.9,
  slideNumber: 'c',
});

deck.on('slidechanged', function(event) {
  const { indexh, indexv } = event;
  const reveal = document.querySelector('.reveal');
  const slides = document.querySelector('.slides');

  if (indexh === 0) {
    reveal.classList.remove('blur-background');
    slides.classList.remove('parchemin');
  } else {
    reveal.classList.add('blur-background');
    slides.classList.add('parchemin');
  }

  if ((indexh === 4 && indexv === 2) || (indexh === 5 && indexv === 2) || (indexh === 9 && indexv === 1)) {
    slides.style.height = '1020px';
  } else if (indexh === 7 && indexv === 3) {
    slides.style.height = '1060px';
  } else {
    slides.style.height = '954px';
  }

  const currentSlide = event.currentSlide;
  if (currentSlide.querySelector('#logos')) {
    document.getElementById('logos').classList.add('logo-max');
  }
  if (currentSlide.querySelector('#ivyBenchmarkChart')) {
    renderIvyChart();
  }

  initFragmentNotes(currentSlide);
});

deck.on('fragmentshown', function(event) {
  const slide = event.fragment.closest('section');
  const fragmentIndex = parseInt(event.fragment.dataset.fragmentIndex ?? '0', 10);
  syncFragmentNotes(slide, fragmentIndex);
});

deck.on('fragmenthidden', function(event) {
  const slide = event.fragment.closest('section');
  const fragmentIndex = parseInt(event.fragment.dataset.fragmentIndex ?? '0', 10);
  syncFragmentNotes(slide, fragmentIndex - 1);
});

deck.on('ready', () => {
  injectJdBlocks();
  injectSectionNums();

  const slides = document.querySelector('.slides');
  slides.classList.remove('parchemin');

  const firstSlide = deck.getCurrentSlide();
  if (firstSlide) initFragmentNotes(firstSlide);

  const originalOpen = window.open;
  window.open = function (...args) {
    const win = originalOpen.apply(window, args);
    const iv  = setInterval(() => {
      if (win.document && win.document.head) {
        const link  = win.document.createElement('link');
        link.rel    = 'stylesheet';
        link.href   = 'notes.css';
        win.document.head.appendChild(link);
        clearInterval(iv);
      }
    }, 100);
    return win;
  };
});