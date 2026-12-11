(() => {
  const { art, original, status, start, reset, instruction, showOriginal, animate, getPosition, setPosition, travel } = openScene();
  const pump = art.querySelector('.pump');
  const wheel = art.querySelector('.pump-hub');
  const items = [...art.querySelectorAll('.litter')];
  const home = [50, 52];
  const order = [0, 1, 3, 5, 4, 2];
  let running = false;
  let finished = false;
  let rotation = 0;

  async function roll(destination, duration) {
    const from = getPosition(pump);
    const span = Math.hypot(destination[0] - from[0], destination[1] - from[1]);
    const angle = rotation + span * 8 * (destination[0] < from[0] ? -1 : 1);
    const turn = animate(wheel, [{ rotate: rotation + 'deg' }, { rotate: angle + 'deg' }], duration, 'ease-out');
    await Promise.all([travel(pump, from, destination, duration), turn.finished]);
    rotation = angle;
    wheel.style.rotate = rotation + 'deg';
    setPosition(pump, destination);
  }

  async function clean() {
    if (running || finished) return;
    running = true;
    original.hidden = true;
    start.disabled = true;
    status.textContent = 'Мехи сжимаются и расправляются. Пылесос собирает мусор';
    for (const index of order) {
      const item = items[index];
      const [x, y] = getPosition(item);
      const destination = [x + (x < 50 ? 8 : -8), Math.min(y + 3, 68)];
      await roll(destination, 335);
      pump.classList.add('is-pumping');
      const dx = (destination[0] - x) * art.clientWidth / 100;
      const dy = (destination[1] + 7 - y) * art.clientHeight / 100;
      await animate(item, [
        { transform: 'translate(0, 0)', opacity: 1 },
        { transform: `translate(${dx}px, ${dy}px) scale(.17)`, opacity: 0 }
      ], 300, 'ease-in').finished;
      item.hidden = true;
      pump.classList.remove('is-pumping');
    }
    await roll(home, 370);
    finished = true;
    running = false;
    reset.hidden = false;
    start.hidden = true;
    status.textContent = 'Поток воздуха затянул мусор в пылесос';
    BookProgress.complete(10);
  }

  setPosition(pump, home);
  pump.addEventListener('click', clean);
  start.addEventListener('click', clean);
  reset.addEventListener('click', () => {
    items.forEach(item => { item.hidden = false; });
    rotation = 0;
    wheel.style.removeProperty('rotate');
    showOriginal();
    finished = false;
    reset.hidden = true;
    start.hidden = false;
    start.disabled = false;
    status.textContent = instruction;
    start.focus();
  });
})();
