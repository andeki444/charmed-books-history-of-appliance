(() => {
  const { art, original, status, start, reset, instruction, showOriginal, getPosition, setPosition, travel } = openScene();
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
      ? `Точек в маршруте: ${route.length}. Нажми на пылесос, чтобы он поехал.`
      : instruction;
  }));

  async function drive() {
    if (running) return;
    if (!route.length) {
      status.textContent = 'Сначала отметь хотя бы одну точку на полу.';
      return;
    }
    if (visited) renderRoute();
    running = true;
    [start, reset, robot, ...buttons].forEach(button => { button.disabled = true; });
    status.textContent = 'Пылесос едет по маршруту и обходит мебель…';
    const sequence = getRoute();
    let next = 0;
    for (const name of sequence) {
      const from = getPosition(robot);
      const destination = nodes[name];
      await travel(robot, from, destination, Math.max(180, Math.hypot(destination[0] - from[0], destination[1] - from[1]) * 15));
      setPosition(robot, destination);
      if (route[next] === name) {
        buttons.find(button => button.dataset.waypoint === name).classList.add('is-clean');
        next++;
      }
    }
    running = false;
    visited = true;
    [start, reset, robot, ...buttons].forEach(button => { button.disabled = false; });
    status.textContent = `Уборка закончена. Пылесос посетил все точки маршрута: ${route.length}.`;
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
