(() => {
  const { art, original, status, start, reset, instruction, showOriginal, getPosition, setPosition, animate, reducedMotion } = openScene();
  const robot = art.querySelector('.robot');
  const line = art.querySelector('polyline');
  const buttons = [...art.querySelectorAll('[data-waypoint]')];
  const home = getPosition(robot);
  const nodes = {
    home, lowerRight: [53, 72], bottom: [43, 79], nearLamp: [30, 68],
    left: [22, 50], nearRug: [32, 51], rug: [42, 43], right: [73, 46], underWindow: [70, 55]
  };
  // Segments stay on the floor around the cabinet, lamp and sofa.
  const paths = [
    ['home', 'underWindow', 'right'],
    ['home', 'lowerRight', 'bottom', 'nearLamp', 'left', 'nearRug', 'rug'],
    ['nearLamp', 'nearRug']
  ];
  let route = [];
  let running = false;
  let visited = false;

  function pathBetween(from, to) {
    const queue = [[from]];
    const seen = new Set([from]);
    while (queue.length) {
      const path = queue.shift();
      const last = path.at(-1);
      if (last === to) return path.slice(1);
      paths.forEach(segment => {
        const index = segment.indexOf(last);
        if (index < 0) return;
        [segment[index - 1], segment[index + 1]].forEach(neighbor => {
          if (!neighbor || seen.has(neighbor)) return;
          seen.add(neighbor);
          queue.push([...path, neighbor]);
        });
      });
    }
    return [];
  }

  function getRoute() {
    return route.flatMap((point, index) => pathBetween(route[index - 1] || 'home', point));
  }

  function renderRoute() {
    buttons.forEach(button => {
      const order = route.indexOf(button.dataset.waypoint);
      button.setAttribute('aria-pressed', String(order >= 0));
      button.firstElementChild.textContent = order >= 0 ? order + 1 : '';
      button.classList.remove('is-clean');
    });
    const points = [home, ...getRoute().map(name => nodes[name])];
    line.setAttribute('points', points.map(([x, y]) => `${x},${y}`).join(' '));
    setPosition(robot, home);
    start.disabled = reset.disabled = route.length === 0;
  }

  buttons.forEach(button => button.addEventListener('click', () => {
    original.hidden = true;
    const point = button.dataset.waypoint;
    const index = route.indexOf(point);
    if (index >= 0) route.splice(index, 1);
    else route.push(point);
    visited = false;
    renderRoute();
    status.textContent = route.length
      ? `Точек в маршруте: ${route.length}. Теперь можно запустить пылесос`
      : instruction;
  }));

  async function drive() {
    if (running) return;
    if (!route.length) {
      status.textContent = 'Сначала отметьте хотя бы одну точку на полу';
      return;
    }
    if (visited) renderRoute();
    running = true;
    [start, reset, robot, ...buttons].forEach(button => { button.disabled = true; });
    status.textContent = 'Пылесос едет по маршруту и обходит мебель';
    const sequence = ['home', ...getRoute()];
    let distance = 0;
    const stops = sequence.map((name, index) => {
      const current = nodes[name];
      if (index) {
        const previous = nodes[sequence[index - 1]];
        distance += Math.hypot(current[0] - previous[0], current[1] - previous[1]);
      }
      return { name, current, distance };
    });
    const duration = Math.max(550, distance * 19);
    const visitedButtons = route.map(name => buttons.find(button => button.dataset.waypoint === name));
    const timers = [];
    if (!reducedMotion.matches) {
      visitedButtons.forEach(button => {
        const stop = stops.find(point => point.name === button.dataset.waypoint);
        timers.push(setTimeout(() => button.classList.add('is-clean'), stop.distance / distance * duration));
      });
    }
    const motion = animate(robot, stops.map(({current: [x, y], distance: traveled}) => ({
      transform: `translate(${x - home[0]}cqw, ${y - home[1]}cqw)`,
      offset: traveled / distance
    })), duration, 'linear');
    await motion.finished;
    timers.forEach(clearTimeout);
    setPosition(robot, stops.at(-1).current);
    visitedButtons.forEach(button => button.classList.add('is-clean'));
    running = false;
    visited = true;
    [start, reset, robot, ...buttons].forEach(button => { button.disabled = false; });
    status.textContent = `Уборка завершена. Посещено точек: ${route.length}`;
    BookProgress.complete(12);
  }

  start.addEventListener('click', drive);
  robot.addEventListener('click', drive);
  reset.addEventListener('click', () => {
    route = [];
    visited = false;
    renderRoute();
    status.textContent = instruction;
    showOriginal();
  });
})();
