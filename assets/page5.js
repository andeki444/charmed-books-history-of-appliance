document.addEventListener('DOMContentLoaded', () => {
  const buttons = [...document.querySelectorAll('[data-step]')];
  const layers = ['sand', 'water', 'food'].map(name => document.getElementById('layer-' + name));
  const status = document.getElementById('diy-status');
  const nextStatus = [
    'Добавьте холодную воду и лёд',
    'Поставьте продукты во внутреннюю камеру',
    'Вода забирает тепло из внутренней камеры'
  ];

  buttons.forEach((button, index) => {
    button.addEventListener('click', () => {
      layers[index].classList.add('layer-shown');
      button.disabled = true;
      button.removeAttribute('aria-current');
      status.textContent = nextStatus[index];
      const next = buttons[index + 1];
      if (!next) {
        button.closest('.diy-steps').hidden = true;
        BookProgress.complete(5);
        return;
      }
      next.disabled = false;
      next.setAttribute('aria-current', 'step');
      next.focus({ preventScroll: true });
    });
  });
});
