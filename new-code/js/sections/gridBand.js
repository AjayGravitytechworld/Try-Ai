import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { isTouchDevice } from '../core/Sizes.js';

const activeBands = new Set();

export function bindGridBand(app, startEl, endEl = startEl, getHold = () => 0, hostEl = startEl) {
  if (isTouchDevice()) {
    const band = document.createElement('div');
    band.className = 'grid-band grid-lines';
    hostEl.prepend(band);
    const update = () => {
      const { top } = hostEl.getBoundingClientRect();
      const offset = Math.round((top - startEl.getBoundingClientRect().top) / 34) * 34;
      const h = endEl.getBoundingClientRect().bottom - top + offset;
      band.style.top = `${-offset}px`;
      band.style.height = `${(Math.floor(h / 34 - 0.5) + 0.5) * 34}px`;
    };
    update();
    ScrollTrigger.addEventListener('refresh', update);
    return {
      kill: () => {
        ScrollTrigger.removeEventListener('refresh', update);
        band.remove();
      },
    };
  }

  const sync = (st) => {
    const grid = app.gl?.world?.grid;
    if (!grid) return;
    if (st.isActive) {
      activeBands.add(st);
      grid.band(startEl.getBoundingClientRect().top, endEl.getBoundingClientRect().bottom, getHold());
    } else if (activeBands.delete(st) && !activeBands.size) {
      grid.unband();
    }
  };

  return ScrollTrigger.create({
    trigger: startEl,
    start: 'top bottom',
    endTrigger: endEl,
    end: 'bottom top',
    onUpdate: sync,
    onToggle: sync,
    onRefresh: sync,
  });
}
