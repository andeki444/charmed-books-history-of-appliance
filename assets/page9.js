document.addEventListener('DOMContentLoaded', () => {
  const jar = document.getElementById('jar-container');
  const lid = document.getElementById('jar-lid');
  const water = document.getElementById('jar-water');
  const socks = document.getElementById('jar-socks');
  const foam = document.getElementById('jar-foam');
  const status = document.getElementById('diy-washer-status');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const buttons = ['water', 'socks', 'shake', 'rinse'].map(name => document.getElementById('btn-' + name));

  function advance(index, message) {
    status.textContent = message;
    const next = buttons[index + 1];
    if (!next) {
      buttons[index].closest('.diy-steps').hidden = true;
      BookProgress.complete(9);
      return;
    }
    next.disabled = false;
    next.setAttribute('aria-current', 'step');
    next.focus({ preventScroll: true });
  }

  async function shake() {
    jar.classList.add('shaking');
    await new Promise(resolve => setTimeout(resolve, reduced.matches ? 0 : 1380));
    jar.classList.remove('shaking');
  }

  const steps = [
    () => {
      water.classList.add('filled');
      advance(0, 'Положите носки и закройте крышку');
    },
    () => {
      socks.classList.add('dropped');
      lid.classList.add('closed');
      advance(1, 'Встряхните банку, чтобы постирать носки');
    },
    async () => {
      status.textContent = 'Носки перемешиваются с мыльной водой';
      foam.classList.add('visible');
      await shake();
      advance(2, 'Замените мыльную воду чистой и прополощите носки');
    },
    async () => {
      status.textContent = 'Носки полощутся в чистой воде';
      foam.classList.remove('visible');
      water.classList.add('clean-rinse');
      await shake();
      advance(3, 'Носки выстираны и прополосканы');
    }
  ];
  buttons.forEach((button, index) => button.addEventListener('click', () => {
    button.disabled = true;
    button.removeAttribute('aria-current');
    steps[index]();
  }));
});
