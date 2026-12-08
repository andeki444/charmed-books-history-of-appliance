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
    model.classList.add('heating');
    status.textContent = `Нагревается ${distance === 'near' ? 'ближний' : 'дальний'} ломтик…`;
    setTimeout(() => {
      warmed.add(distance);
      model.classList.remove('heating');
      model.querySelector('.' + distance).classList.add('warmed');
      const remaining = buttons.find(control => !warmed.has(control.dataset.distance));
      if (remaining) {
        remaining.disabled = false;
        remaining.focus({ preventScroll: true });
        status.textContent = 'Первый ломтик готов. Подогрейте второй для сравнения.';
      } else {
        reset.hidden = false;
        reset.focus({ preventScroll: true });
        status.textContent = 'Ближний ломтик подрумянился сильнее. Можно вернуться в комнату.';
        BookProgress.complete(17);
      }
    }, reduced.matches ? 0 : 650);
  }));

  reset.addEventListener('click', () => {
    warmed.clear();
    model.querySelectorAll('.bread-sample').forEach(sample => sample.classList.remove('warmed'));
    buttons.forEach(button => { button.disabled = false; });
    status.textContent = 'Подогрейте оба ломтика и сравните цвет.';
    reset.hidden = true;
    buttons[0].focus({ preventScroll: true });
  });
})();
