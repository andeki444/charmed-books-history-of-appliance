(() => {
  const { activity, art, original, controls, status, start, wait, reducedMotion } = openScene();
  const lever = art.querySelector('.lever');
  const toast = art.querySelector('.toast');
  const progress = activity.querySelector('progress');
  const stop = activity.querySelector('[data-stop]');
  const duration = 6000;
  let begin = 0;
  let frame = 0;
  let running = false;
  let popping = false;

  async function finish() {
    if (!running) return;
    running = false;
    popping = true;
    cancelAnimationFrame(frame);
    const value = Math.min(100, (performance.now() - begin) / duration * 100);
    progress.value = value;
    colorToast(toast, value / 100);
    popToast(toast);
    const golden = value >= 54 && value < 80;
    status.textContent = golden ? 'Золотистый тост готов! Ты вовремя поднял рычаг.'
      : value < 54 ? 'Слишком рано. Попробуй дождаться золотой зоны.'
      : 'Тост подгорел. На следующей попытке подними рычаг раньше.';
    stop.disabled = true;
    await wait(reducedMotion.matches ? 0 : 450);
    if (golden) BookProgress.complete(15);
    popping = false;
    start.disabled = false;
    start.textContent = 'Ещё раз';
    if (document.activeElement === document.body) start.focus({ preventScroll: true });
  }

  function tick(now) {
    const part = Math.min(1, (now - begin) / duration);
    if (progress.value < 54 && part >= .54) status.textContent = 'Золотая зона! Подними тост сейчас.';
    progress.value = part * 100;
    colorToast(toast, part);
    if (part < 1) frame = requestAnimationFrame(tick);
    else finish();
  }

  function beginToasting() {
    if (running || popping) return;
    running = true;
    controls.open = true;
    original.hidden = true;
    progress.value = 0;
    colorToast(toast, 0);
    toast.classList.remove('is-flying');
    toast.classList.add('in-slot');
    status.textContent = 'Тост поджаривается. Следи за полоской и подними тост в золотой зоне.';
    start.disabled = true;
    stop.disabled = false;
    stop.focus({ preventScroll: true });
    begin = performance.now();
    frame = requestAnimationFrame(tick);
  }

  start.addEventListener('click', beginToasting);
  stop.addEventListener('click', finish);
  lever.addEventListener('click', () => running ? finish() : beginToasting());
})();
