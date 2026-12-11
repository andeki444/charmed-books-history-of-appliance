document.addEventListener('DOMContentLoaded', () => {
  const art = document.querySelector('.thor-art');
  const washer = document.getElementById('thor-washer');
  const bubble = document.getElementById('bubble-hold');
  const button = document.getElementById('hold-motor');
  const status = document.getElementById('motor-status');
  const progress = document.getElementById('motor-progress');
  const runTime = 1900;
  let held = 0;
  let pressedAt = null;
  let pointer = null;
  let frame = 0;

  function stopHold() {
    if (pressedAt === null) return;
    held = Math.min(runTime, held + performance.now() - pressedAt);
    pressedAt = null;
    pointer = null;
    cancelAnimationFrame(frame);
    art.classList.remove('motor-running');
    progress.value = Math.floor(100 * held / runTime);

    if (held >= runTime) {
      art.classList.add('motor-finished');
      button.disabled = true;
      status.textContent = 'Мотор раскрутил барабан';
      BookProgress.complete(7);
    } else {
      status.textContent = 'Продолжите удерживать кнопку';
    }
  }

  function tick(now) {
    const total = held + Math.max(0, now - pressedAt);
    if (total >= runTime) {
      stopHold();
      return;
    }
    progress.value = Math.floor(100 * total / runTime);
    frame = requestAnimationFrame(tick);
  }

  function startHold() {
    if (pressedAt !== null || held >= runTime) return false;
    pressedAt = performance.now();
    status.textContent = 'Барабан набирает ход';
    art.classList.add('motor-running');
    frame = requestAnimationFrame(tick);
    return true;
  }

  [washer, bubble, button].forEach(target => {
    target.addEventListener('pointerdown', event => {
      if (!event.isPrimary || event.button !== 0 || !startHold()) return;
      pointer = event.pointerId;
      target.setPointerCapture(pointer);
    });
    for (const name of ['pointerup', 'pointercancel', 'lostpointercapture']) {
      target.addEventListener(name, event => {
        if (pointer === event.pointerId) stopHold();
      });
    }
    target.addEventListener('contextmenu', event => event.preventDefault());
  });

  button.addEventListener('keydown', event => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    if (!event.repeat) startHold();
  });
  button.addEventListener('keyup', event => {
    if ((event.key === 'Enter' || event.key === ' ') && pointer === null) stopHold();
  });
  button.addEventListener('blur', () => { if (pointer === null) stopHold(); });
  window.addEventListener('blur', stopHold);
});
