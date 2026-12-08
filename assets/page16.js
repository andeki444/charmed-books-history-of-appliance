(() => {
  const scene = openScene();
  const { activity, art, original, controls, status, start, loadFrame, reducedMotion, wait, animate } = scene;
  const bread = activity.querySelector('#bread');
  const level = activity.querySelector('#browning');
  const output = activity.querySelector('#level');
  const lever = art.querySelector('.lever');
  const mode = art.querySelector('.toaster-mode');
  const toast = art.querySelector('.toast');
  const dog = art.querySelector('.toast-dog-carry');
  const frames = Promise.allSettled(['toaster-dog-1.jpg', 'toaster-dog-2.jpg'].map(loadFrame));
  let running = false;

  level.addEventListener('input', () => { output.value = level.value; });
  function showModes() {
    controls.open = true;
    bread.focus({ preventScroll: true });
  }

  async function toastBread() {
    if (running) return;
    running = true;
    const buttons = [start, bread, level, lever];
    buttons.forEach(control => { control.disabled = true; });
    mode.hidden = true;
    original.hidden = true;
    toast.hidden = false;
    toast.classList.remove('is-flying');
    toast.classList.add('in-slot');
    colorToast(toast, 0, bread.value);
    status.textContent = bread.value === 'frozen' ? 'Хлеб размораживается и поджаривается…' : 'Хлеб поджаривается…';
    await wait((bread.value === 'frozen' ? 850 : 450) + Number(level.value) * 205);

    const pause = reducedMotion.matches ? 0 : 1;
    colorToast(toast, Number(level.value) * .122, bread.value);
    toast.parentElement.classList.add('is-popping');
    popToast(toast);
    status.textContent = 'Тост готов. Смотри, кто рядом!';
    await wait(480 * pause);
    toast.hidden = true;
    toast.parentElement.classList.remove('is-popping');
    for (const [index, frame] of (await frames).entries()) {
      if (frame.status !== 'fulfilled') continue;
      original.src = frame.value;
      original.hidden = false;
      await wait((index === 0 ? 560 : 300) * pause);
    }
    dog.hidden = false;
    original.hidden = true;
    await animate(dog, [{ transform: 'translateX(0)' }, { transform: 'translateX(-110%)' }], 850, 'ease-in').finished;
    dog.hidden = true;
    running = false;
    buttons.forEach(control => { control.disabled = false; });
    start.textContent = 'Поджарить ещё';
    status.textContent = 'Пёс утащил тост! Можно повторить или читать дальше.';
    BookProgress.complete(16);
  }

  mode.addEventListener('click', showModes);
  controls.addEventListener('toggle', () => mode.setAttribute('aria-expanded', String(controls.open)));
  lever.addEventListener('click', () => controls.open ? toastBread() : showModes());
  start.addEventListener('click', toastBread);
})();
