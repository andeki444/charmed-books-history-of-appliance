document.addEventListener('DOMContentLoaded', () => {
  const door = document.getElementById('door-closed');
  const bubble = document.getElementById('bubble3');
  const open = document.getElementById('open-fridge');
  const art = document.querySelector('#scene .art');
  const cat = document.getElementById('cat-walk');
  const status = document.getElementById('fridge-status');
  const actions = document.querySelector('.scene-end-actions');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');

  async function openFridge() {
    if (open.disabled) return;
    open.disabled = true;
    art.classList.add('fridge-open');
    status.textContent = 'Дверца открыта';
    const duration = reduced.matches ? 0 : 240;
    await new Promise(resolve => setTimeout(resolve, duration));
    art.classList.add('icecream-falling');
    await cat.animate([
      { translate: '0 0' },
      { translate: '19% -6%' },
      { translate: '43% 0' }
    ], { duration: reduced.matches ? 0 : 640, easing: 'ease-out', fill: 'forwards' }).finished;
    open.parentElement.hidden = true;
    actions.hidden = false;
    status.textContent = 'Мороженое упало, и кот подошёл к нему';
    BookProgress.complete(4);
  }

  [door, bubble, open].forEach(target => target.addEventListener('click', openFridge));
});
