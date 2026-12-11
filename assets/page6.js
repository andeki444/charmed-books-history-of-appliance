document.addEventListener('DOMContentLoaded', () => {
  const closeup = document.getElementById('closeup-layer');
  const shirt = document.getElementById('shirt');
  const hotspot = document.getElementById('board-hotspot');
  const open = document.getElementById('show-washboard');
  const rub = document.getElementById('rub-shirt');
  const hint = document.getElementById('wash-hint');
  const progress = document.getElementById('wash-progress');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let gesture;
  let effort = 0;
  let offset = 0;
  let frame = 0;
  let alternativeStroke;
  let done = false;

  function openWashboard(event) {
    closeup.inert = false;
    closeup.classList.add('active');
    open.hidden = hotspot.hidden = true;
    rub.hidden = progress.hidden = false;
    hint.textContent = 'Зажмите футболку и ведите её вверх-вниз по доске';
    if (event.detail === 0) shirt.focus({ preventScroll: true });
  }
  open.addEventListener('click', openWashboard);
  hotspot.addEventListener('click', openWashboard);

  function render() {
    frame = 0;
    shirt.style.setProperty('--stroke', offset + 'px');
    shirt.style.setProperty('--stroke-x', -offset * .18 + 'px');
    shirt.style.setProperty('--fold-angle', offset * .027 + 'deg');
  }
  function queueRender() {
    if (!frame) frame = requestAnimationFrame(render);
  }

  function endStroke() {
    const pointer = gesture?.id;
    gesture = null;
    if (pointer != null && shirt.hasPointerCapture(pointer)) shirt.releasePointerCapture(pointer);
    shirt.classList.remove('scrubbing');
    offset = 0;
    queueRender();
    finishWash();
  }

  function finishWash() {
    if (done || effort < 1) return;
    done = true;
    shirt.disabled = rub.disabled = true;
    hint.textContent = 'Футболка выстирана';
    BookProgress.complete(6);
  }

  function addEffort(amount, range) {
    effort = Math.min(1, effort + amount / (range * 8));
    progress.value = Math.round(effort * 100);
    if (!gesture) finishWash();
  }

  function rangeOfMotion() {
    return Math.max(20, Math.min(54, closeup.clientWidth * .085));
  }
  function alongBoard(event) {
    return event.clientY - event.clientX * .18;
  }

  shirt.addEventListener('pointerdown', event => {
    if (done || gesture || event.button !== 0 || !event.isPrimary) return;
    alternativeStroke?.cancel();
    gesture = { id: event.pointerId, last: alongBoard(event), range: rangeOfMotion(), moved: false };
    shirt.setPointerCapture(event.pointerId);
  });
  shirt.addEventListener('pointermove', event => {
    if (gesture?.id !== event.pointerId || effort >= 1) return;
    const axis = alongBoard(event);
    const delta = axis - gesture.last;
    if (Math.abs(delta) < (gesture.moved ? 2 : 8)) return;
    if (!gesture.moved) shirt.classList.add('scrubbing');
    gesture.moved = true;
    gesture.last = axis;
    const next = Math.max(-gesture.range, Math.min(gesture.range, offset + delta));
    const distance = Math.abs(next - offset);
    offset = next;
    queueRender();
    addEffort(distance, gesture.range);
  });
  for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    shirt.addEventListener(event, pointer => {
      if (gesture?.id === pointer.pointerId) endStroke();
    });
  }
  window.addEventListener('blur', endStroke);

  function rubOnce() {
    if (done || gesture || alternativeStroke?.playState === 'running') return;
    const range = rangeOfMotion();
    if (!reduced.matches) {
      alternativeStroke = shirt.animate([
        { transform: 'none' },
        { transform: `translate(${range * .18}px, ${-range}px) rotate(-1deg)` },
        { transform: `translate(${range * -.18}px, ${range}px) rotate(1deg)` },
        { transform: 'none' }
      ], { duration: 540, easing: 'ease-in-out' });
      alternativeStroke.onfinish = () => addEffort(range * 2, range);
    } else {
      addEffort(range * 2, range);
    }
  }
  rub.addEventListener('click', rubOnce);
  shirt.addEventListener('click', event => { if (event.detail === 0) rubOnce(); });
});
