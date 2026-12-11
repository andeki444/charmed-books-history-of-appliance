/* Общие операции со сценой. Сценарии находятся в pageN.js. */
const openScene = () => {
  const activity = document.querySelector('[data-activity]');

  const art = activity.querySelector('.art');
  const original = art.querySelector('[data-initial]');
  const originalSrc = original.getAttribute('src');
  const controls = activity.querySelector('.scene-controls');
  const status = activity.querySelector('.activity-status');
  const start = activity.querySelector('[data-start]');
  const reset = activity.querySelector('[data-reset]');
  const instruction = status.textContent;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const wait = (duration) => new Promise(resolve => setTimeout(resolve, duration));

  function showOriginal(filename) {
    original.src = filename ? './assets/img/template/' + filename : originalSrc;
    original.hidden = false;
  }

  function animate(element, frames, duration, easing = 'ease-in-out') {
    return element.animate(frames, { duration: reducedMotion.matches ? 0 : duration, easing });
  }

  function getPosition(element) {
    const style = element.style;
    return [parseFloat(style.getPropertyValue('--x')), parseFloat(style.getPropertyValue('--y'))];
  }

  function setPosition(element, [x, y]) {
    element.style.setProperty('--x', x + '%');
    element.style.setProperty('--y', y + '%');
  }

  function travel(element, from, to, duration) {
    const dx = (to[0] - from[0]) * art.clientWidth / 100;
    const dy = (to[1] - from[1]) * art.clientHeight / 100;
    return animate(element, [
      { transform: 'translate(0, 0)' },
      { transform: `translate(${dx}px, ${dy}px)` }
    ], duration, 'ease-out').finished;
  }
  return { activity, art, original, controls, status, start, reset, instruction, showOriginal, reducedMotion, wait, animate, getPosition, setPosition, travel };
};
