(() => {
  const model = document.querySelector('.filter-model');
  const paper = [...model.querySelectorAll('.paper-piece')];
  const work = document.getElementById('filter-work');
  const reset = document.getElementById('filter-reset');
  const status = document.getElementById('filter-status');
  let caught = 0;

  work.addEventListener('click', () => {
    if (!model.classList.contains('fitted')) {
      model.classList.add('fitted');
      work.textContent = 'Собрать бумажку';
      status.textContent = 'Фильтр на месте. Соберите три бумажки.';
      return;
    }
    paper[caught++].classList.add('caught');
    status.textContent = `Фильтр задержал ${caught} из ${paper.length} бумажек.`;
    if (caught !== paper.length) return;
    work.disabled = true;
    reset.hidden = false;
    reset.focus({ preventScroll: true });
    status.textContent = 'Все бумажки остались на фильтре! Можно вернуться в комнату.';
    BookProgress.complete(13);
  });

  reset.addEventListener('click', () => {
    caught = 0;
    model.classList.remove('fitted');
    paper.forEach(piece => piece.classList.remove('caught'));
    work.disabled = false;
    work.textContent = 'Установить фильтр';
    reset.hidden = true;
    status.textContent = 'Установите фильтр на бутылку.';
    work.focus({ preventScroll: true });
  });
})();
