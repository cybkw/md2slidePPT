// Minimal standalone browser runtime (~4KB minified) for offline single-file HTML slides.
// Zero external framework dependencies.

export {};

interface DeckRuntimeConfig {
  canvasWidth: number;
  canvasHeight: number;
  hasMermaid: boolean;
  mermaidConfig?: Record<string, unknown>;
}

declare global {
  interface Window {
    __MD2SLIDE_CONFIG__?: DeckRuntimeConfig;
    mermaid?: {
      initialize: (config: Record<string, unknown>) => void;
      run: (opts?: { nodes?: ArrayLike<Element> }) => Promise<void> | void;
    };
  }
}

(function initMd2SlidePlayer() {
  const cfg = window.__MD2SLIDE_CONFIG__ ?? {
    canvasWidth: 1280,
    canvasHeight: 720,
    hasMermaid: false,
  };

  const slides = Array.from(document.querySelectorAll<HTMLElement>('.md2slide-slide'));
  const stage = document.getElementById('md2slide-stage');
  const progressBar = document.getElementById('md2slide-progress-bar');
  const counterEl = document.getElementById('md2slide-counter');
  const notesDrawer = document.getElementById('md2slide-notes-drawer');
  const notesBody = document.getElementById('md2slide-notes-body');
  const btnPrev = document.getElementById('md2slide-prev');
  const btnNext = document.getElementById('md2slide-next');
  const btnNotes = document.getElementById('md2slide-notes-toggle');
  const btnFullscreen = document.getElementById('md2slide-fullscreen');
  const hud = document.getElementById('md2slide-hud');

  if (!slides.length || !stage) return;

  let current = 0;
  let notesOpen = false;
  let hudTimer: number | undefined;

  function parseHashIndex(): number {
    const raw = window.location.hash.replace(/^#\/?/, '');
    const parsed = Number.parseInt(raw, 10);
    if (Number.isFinite(parsed) && parsed >= 1 && parsed <= slides.length) {
      return parsed - 1;
    }
    return 0;
  }

  function updateScale() {
    const padX = 24;
    const padY = 24;
    const availW = Math.max(320, window.innerWidth - padX * 2);
    const availH = Math.max(240, window.innerHeight - padY * 2);
    const scale = Math.min(availW / cfg.canvasWidth, availH / cfg.canvasHeight);
    stage!.style.transform = `translate(-50%, -50%) scale(${scale.toFixed(4)})`;
  }

  function renderNotes() {
    if (!notesDrawer || !notesBody) return;
    const slide = slides[current];
    const notes = slide?.dataset.notes?.trim() ?? '';
    notesDrawer.classList.toggle('is-open', notesOpen);
    if (btnNotes) {
      btnNotes.classList.toggle('is-active', notesOpen);
      btnNotes.classList.toggle('has-notes', notes.length > 0);
    }
    if (notes) {
      notesBody.textContent = notes;
      notesBody.classList.remove('is-empty');
    } else {
      notesBody.textContent = '当前页无演讲者备注';
      notesBody.classList.add('is-empty');
    }
  }

  function goTo(index: number, syncHash = true) {
    const nextIdx = Math.max(0, Math.min(slides.length - 1, index));
    current = nextIdx;

    slides.forEach((el, i) => {
      const active = i === current;
      el.classList.toggle('is-active', active);
      el.setAttribute('aria-hidden', active ? 'false' : 'true');
    });

    if (progressBar) {
      const pct = slides.length > 1 ? ((current + 1) / slides.length) * 100 : 100;
      progressBar.style.width = `${pct.toFixed(2)}%`;
    }

    if (counterEl) {
      const curStr = String(current + 1).padStart(2, '0');
      const totStr = String(slides.length).padStart(2, '0');
      counterEl.textContent = `${curStr} / ${totStr}`;
    }

    if (btnPrev) (btnPrev as HTMLButtonElement).disabled = current === 0;
    if (btnNext) (btnNext as HTMLButtonElement).disabled = current === slides.length - 1;

    if (syncHash) {
      const targetHash = `#${current + 1}`;
      if (window.location.hash !== targetHash) {
        history.replaceState(null, '', targetHash);
      }
    }

    renderNotes();
  }

  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }

  function toggleNotes() {
    notesOpen = !notesOpen;
    renderNotes();
  }

  function wakeHud() {
    if (!hud) return;
    hud.classList.add('is-visible');
    if (hudTimer) window.clearTimeout(hudTimer);
    hudTimer = window.setTimeout(() => {
      hud.classList.remove('is-visible');
    }, 2400);
  }

  function initMermaid() {
    if (!cfg.hasMermaid || !window.mermaid) return;
    const nodes = Array.from(document.querySelectorAll<HTMLElement>('.mermaid'));
    if (!nodes.length) return;

    try {
      window.mermaid.initialize({
        startOnLoad: false,
        securityLevel: 'loose',
        htmlLabels: false,
        ...(cfg.mermaidConfig ?? {}),
      });
      // Temporarily reset stage scale to 1 and reveal hidden slides so Mermaid
      // measures exact unscaled text bounding boxes without clipping CJK labels.
      const prevTransform = stage!.style.transform;
      stage!.style.transform = 'translate(-50%, -50%) scale(1)';
      const hiddenSlides = slides.filter((s) => !s.classList.contains('is-active'));
      hiddenSlides.forEach((s) => s.classList.add('is-measuring'));

      Promise.resolve(window.mermaid.run({ nodes })).finally(() => {
        hiddenSlides.forEach((s) => s.classList.remove('is-measuring'));
        stage!.style.transform = prevTransform;
        updateScale();
        document.documentElement.dataset.mermaidReady = 'true';
      });
    } catch {
      updateScale();
      document.documentElement.dataset.mermaidReady = 'error';
    }
  }

  // Events
  btnPrev?.addEventListener('click', () => goTo(current - 1));
  btnNext?.addEventListener('click', () => goTo(current + 1));
  btnNotes?.addEventListener('click', toggleNotes);
  btnFullscreen?.addEventListener('click', toggleFullscreen);

  window.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    switch (e.key) {
      case 'ArrowRight':
      case 'ArrowDown':
      case 'PageDown':
      case ' ':
        e.preventDefault();
        goTo(current + 1);
        break;
      case 'ArrowLeft':
      case 'ArrowUp':
      case 'PageUp':
        e.preventDefault();
        goTo(current - 1);
        break;
      case 'Home':
        e.preventDefault();
        goTo(0);
        break;
      case 'End':
        e.preventDefault();
        goTo(slides.length - 1);
        break;
      case 'f':
      case 'F':
        e.preventDefault();
        toggleFullscreen();
        break;
      case 'n':
      case 'N':
        e.preventDefault();
        toggleNotes();
        break;
      case 'Escape':
        if (notesOpen) {
          notesOpen = false;
          renderNotes();
        }
        break;
    }
  });

  window.addEventListener('hashchange', () => {
    goTo(parseHashIndex(), false);
  });

  window.addEventListener('resize', updateScale);
  window.addEventListener('mousemove', wakeHud, { passive: true });
  document.addEventListener('fullscreenchange', updateScale);

  // Touch swipe support
  let touchStartX = 0;
  window.addEventListener(
    'touchstart',
    (e) => {
      touchStartX = e.touches[0]?.clientX ?? 0;
    },
    { passive: true },
  );
  window.addEventListener(
    'touchend',
    (e) => {
      const endX = e.changedTouches[0]?.clientX ?? 0;
      const dx = endX - touchStartX;
      if (Math.abs(dx) > 48) {
        goTo(dx < 0 ? current + 1 : current - 1);
      }
    },
    { passive: true },
  );

  // Boot
  updateScale();
  goTo(parseHashIndex(), false);
  initMermaid();
  wakeHud();
})();
