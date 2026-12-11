(() => {
  const { activity, art, original, status, start, animate } = openScene();
  const lever = art.querySelector('.timer-lever');
  const callout = art.querySelector('.timer-callout');
  const toast = art.querySelector('.toast');
  const track = activity.querySelector('.timer-track');
  const progress = activity.querySelector('progress');
  const stop = activity.querySelector('[data-stop]');
  const totalTime = 6400;
  const readyFrom = 52;
  const readyUntil = 82;
  let begin = 0;
  let frame = 0;
  let state = 'ready';

  function showTime(value) {
    track.style.setProperty('--timer-position', value + '%');
    const rounded = Math.floor(value);
    if (progress.value !== rounded) progress.value = rounded;
  }

  async function finish() {
    if (state !== 'heating') return;
    state = 'finishing';
    cancelAnimationFrame(frame);
    const value = Math.min(100, (performance.now() - begin) / totalTime * 100);
    showTime(value);
    setToastShade(toast, value / 100);
    const done = value >= readyFrom && value < readyUntil;
    status.textContent = done ? 'Тост подрумянился'
      : value < readyFrom ? 'Тост поднят рано. В следующей попытке дождитесь золотой зоны'
      : 'Тост подгорел. В следующей попытке поднимите его раньше';
    stop.disabled = lever.disabled = true;
    await raiseToast(toast, animate);
    if (done) BookProgress.complete(15);
    state = 'ready';
    start.textContent = 'Поджарить ещё раз';
    start.disabled = lever.disabled = false;
    lever.setAttribute('aria-label', 'Опустить рычаг тостера');
    stop.hidden = true;
    start.hidden = false;
    if (document.activeElement === document.body) start.focus({ preventScroll: true });
  }

  function tick(now) {
    const value = Math.min(100, (now - begin) / totalTime * 100);
    if (progress.value < readyFrom && value >= readyFrom) {
      status.textContent = 'Тост подрумянился. Поднимите рычаг';
    } else if (progress.value < readyUntil && value >= readyUntil) {
      status.textContent = 'Золотая зона пройдена';
    }
    showTime(value);
    if (value >= 100) finish();
    else frame = requestAnimationFrame(tick);
  }

  async function beginToasting() {
    if (state !== 'ready') return;
    state = 'lowering';
    original.hidden = callout.hidden = start.hidden = true;
    lever.disabled = true;
    stop.hidden = false;
    stop.disabled = true;
    toast.hidden = false;
    setToastShade(toast, 0);
    showTime(0);
    status.textContent = 'Хлеб поджаривается. Следите за отметкой на шкале';
    track.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    await lowerToast(toast, animate);

    state = 'heating';
    stop.disabled = lever.disabled = false;
    lever.setAttribute('aria-label', 'Поднять рычаг тостера');
    stop.focus({ preventScroll: true });
    begin = performance.now();
    frame = requestAnimationFrame(tick);
  }

  start.addEventListener('click', beginToasting);
  callout.addEventListener('click', beginToasting);
  stop.addEventListener('click', finish);
  lever.addEventListener('click', () => state === 'heating' ? finish() : beginToasting());
})();
