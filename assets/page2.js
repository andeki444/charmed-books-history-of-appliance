document.addEventListener('DOMContentLoaded', () => {
  const ice = document.getElementById('ice');
  const art = ice.closest('.art');
  const dropZone = document.getElementById('drop-zone');
  const hint = document.getElementById('ice-hint');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let drag;

  const originalPosition = [.58, .22];
  const iceSize = [.215, .245];
  const targetCenter = [.55, .64];
  const targetRadius = [.17, .18];

  function placeIce(offsetX, offsetY) {
    const before = ice.getBoundingClientRect();
    ice.style.removeProperty('transform');
    ice.classList.add('placed');
    ice.disabled = true;
    dropZone.classList.add('filled');
    if (!reduced.matches && (offsetX || offsetY)) {
      const after = ice.getBoundingClientRect();
      ice.animate([
        { transform: `translate(${before.left - after.left}px, ${before.top - after.top}px)` },
        { transform: 'none' }
      ], { duration: 200, easing: 'ease-out' });
    }
    hint.textContent = 'Лёд охлаждает продукты в погребе';
    BookProgress.complete(2);
  }

  ice.addEventListener('pointerdown', event => {
    if (event.button !== 0 || !event.isPrimary || drag) return;
    drag = {
      id: event.pointerId, startX: event.clientX, startY: event.clientY,
      width: art.clientWidth, height: art.clientHeight, dx: 0, dy: 0, inside: false
    };
    ice.classList.add('dragging');
    ice.setPointerCapture(event.pointerId);
  });

  ice.addEventListener('pointermove', event => {
    if (drag?.id !== event.pointerId) return;
    const minX = -originalPosition[0] * drag.width;
    const maxX = (1 - originalPosition[0] - iceSize[0]) * drag.width;
    const minY = -originalPosition[1] * drag.height;
    const maxY = (1 - originalPosition[1] - iceSize[1]) * drag.height;
    drag.dx = Math.max(minX, Math.min(maxX, event.clientX - drag.startX));
    drag.dy = Math.max(minY, Math.min(maxY, event.clientY - drag.startY));
    const x = originalPosition[0] + iceSize[0] / 2 + drag.dx / drag.width;
    const y = originalPosition[1] + iceSize[1] / 2 + drag.dy / drag.height;
    drag.inside = Math.hypot((x - targetCenter[0]) / targetRadius[0], (y - targetCenter[1]) / targetRadius[1]) <= 1;
    dropZone.classList.toggle('highlight', drag.inside);
    ice.style.transform = `translate(${drag.dx}px, ${drag.dy}px)`;
  });

  function stop(event) {
    if (drag?.id !== event.pointerId) return;
    const { inside, dx, dy } = drag;
    drag = null;
    ice.classList.remove('dragging');
    dropZone.classList.remove('highlight');
    if (event.type === 'pointerup' && inside) {
      placeIce(dx, dy);
    } else {
      ice.style.removeProperty('transform');
      if (event.type === 'pointerup') hint.textContent = 'Отпустите лёд, когда контур под ним станет сплошным';
    }
  }

  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(name => ice.addEventListener(name, stop));
  ice.addEventListener('click', event => { if (!ice.disabled && event.detail === 0) placeIce(0, 0); });
});
