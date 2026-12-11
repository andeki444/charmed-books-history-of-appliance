(() => {
  const model = document.querySelector('.heat-model');
  const status = document.getElementById('heat-status');
  const reset = document.getElementById('heat-reset');
  const buttons = [...document.querySelectorAll('[data-distance]')];
  const warmed = new Set();
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');

  buttons.forEach(button => button.addEventListener('click', () => {
    const distance = button.dataset.distance;
    buttons.forEach(control => { control.disabled = true; });
    model.dataset.heating = distance;
    model.classList.add('heating');
    model.querySelector('.' + distance).classList.add('warmed');
    status.textContent = `Нагревается ${distance === 'near' ? 'ближний' : 'дальний'} ломтик`;
    setTimeout(() => {
      warmed.add(distance);
      model.classList.remove('heating');
      const remaining = buttons.find(control => !warmed.has(control.dataset.distance));
      if (remaining) {
        remaining.disabled = false;
        buttons.forEach(control => control.classList.toggle('primary-action', control === remaining));
        remaining.focus({ preventScroll: true });
        status.textContent = 'Подогрейте второй ломтик для сравнения';
      } else {
        reset.hidden = false;
        reset.focus({ preventScroll: true });
        status.textContent = 'Ближний ломтик подрумянился сильнее';
        buttons.forEach(control => { control.hidden = true; });
        BookProgress.complete(17);
      }
    }, reduced.matches ? 0 : 650);
  }));

  reset.addEventListener('click', () => {
    warmed.clear();
    delete model.dataset.heating;
    model.querySelectorAll('.bread-sample').forEach(sample => sample.classList.remove('warmed'));
    buttons.forEach((button, index) => {
      button.disabled = button.hidden = false;
      button.classList.toggle('primary-action', index === 0);
    });
    status.textContent = 'Нагрейте оба ломтика и сравните результат';
    reset.hidden = true;
    buttons[0].focus({ preventScroll: true });
  });
})();
