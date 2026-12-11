(() => {
  const { activity, art, original, controls, status, start, reducedMotion, wait, animate } = openScene();
  const bread = activity.querySelector('#bread');
  const level = activity.querySelector('#browning');
  const output = activity.querySelector('#level');
  const mode = art.querySelector('.toaster-mode');
  const slot = art.querySelector('.toast-window');
  const toast = slot.querySelector('.toast');
  const dog = art.querySelector('.toast-dog-track');
  const facing = dog.querySelector('.toast-dog-facing');
  let running = false;

  level.addEventListener('input', () => { output.value = level.value + ' / 5'; });
  mode.addEventListener('click', () => {
    controls.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    bread.focus({ preventScroll: true });
  });

  async function moveDog(keyframes, duration) {
    const motion = animate(dog, keyframes, duration, 'linear');
    dog.style.transform = keyframes.at(-1).transform;
    await motion.finished;
  }

  async function fetchToast() {
    dog.hidden = false;
    status.textContent = 'Тост поднялся';
    await moveDog([
      { transform: 'translate(-58%, 50%)', easing: 'ease-out' },
      { transform: 'translate(-32%, 47%)', offset: .46 },
      { transform: 'translate(-19%, 50%)', offset: .74 },
      { transform: 'translate(-10%, 48%)' }
    ], 750);
    await moveDog([
      { transform: 'translate(-10%, 48%)', easing: 'ease-out' },
      { transform: 'translate(-5%, 14%)', offset: .45, easing: 'ease-out' },
      { transform: 'translate(0%, 0%)' }
    ], 520);

    // Тот же ломтик переходит с прорези к пасти пса.
    facing.append(toast);
    toast.classList.add('carried');
    dog.classList.add('has-toast');
    const bite = animate(toast, [
      { transform: 'translateY(0) scale(1)' },
      { transform: 'translateY(1.6cqw) scale(.66) rotate(12deg)' }
    ], 160, 'ease-out');
    status.textContent = 'Пёс поймал тост';
    await bite.finished;
    if (reducedMotion.matches) await wait(240);
    await moveDog([
      { transform: 'translate(0%, 0%)', easing: 'ease-in' },
      { transform: 'translate(6%, 16%)', offset: .22, easing: 'ease-out' },
      { transform: 'translate(15%, 50%)', offset: .42, easing: 'ease-in' },
      { transform: 'translate(33%, 47%)', offset: .60 },
      { transform: 'translate(57%, 50%)', offset: .79 },
      { transform: 'translate(90%, 49%)' }
    ], 1200);

    dog.hidden = toast.hidden = true;
    dog.classList.remove('has-toast');
    dog.style.removeProperty('transform');
    toast.classList.remove('carried');
    slot.append(toast);
  }

  async function toastBread() {
    if (running) return;
    running = true;
    const inputs = [start, bread, level];
    inputs.forEach(control => { control.disabled = true; });
    mode.hidden = original.hidden = true;
    toast.hidden = false;
    setToastShade(toast, 0, bread.value);
    status.textContent = bread.value === 'frozen' ? 'Тостер размораживает хлеб' : 'Хлеб поджаривается';
    art.scrollIntoView({ block: 'nearest', inline: 'nearest' });

    await lowerToast(toast, animate);
    await wait((bread.value === 'frozen' ? 850 : 500) + Number(level.value) * 170);
    setToastShade(toast, Number(level.value) / 5, bread.value);
    await raiseToast(toast, animate);
    await fetchToast();

    running = false;
    inputs.forEach(control => { control.disabled = false; });
    start.textContent = 'Поджарить ещё раз';
    status.textContent = 'Пёс унёс тост';
    BookProgress.complete(16);
  }

  start.addEventListener('click', toastBread);
})();
