document.addEventListener('DOMContentLoaded', () => {
  const art = document.querySelector('.washer-art');
  const drum = art.querySelector('.drum-laundry');
  const hatch = document.getElementById('washer-shake-zone');
  const bubble = document.getElementById('bubble-shake');
  const start = document.getElementById('start-drum');
  const status = document.getElementById('spin-status');
  const actions = document.querySelector('.scene-end-actions');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let running = false;
  let previousMotion;
  let motionCount = 0;
  let lastImpulse = -Infinity;

  async function runWash() {
    if (running) return;
    running = true;
    window.removeEventListener('devicemotion', checkShake);
    start.disabled = hatch.disabled = true;
    art.classList.add('is-washing');
    status.textContent = 'Барабан вращается. В воде появляется пена';
    const duration = reduced.matches ? 0 : 3200;
    const phaseTwo = setTimeout(() => { art.dataset.phase = 'rinse'; }, duration * .63);
    await drum.animate([
      { transform: 'rotate(0deg)', easing: 'ease-in' },
      { transform: 'rotate(115deg)', offset: .24, easing: 'linear' },
      { transform: 'rotate(620deg)', offset: .78, easing: 'ease-out' },
      { transform: 'rotate(720deg)' }
    ], { duration }).finished;
    clearTimeout(phaseTwo);
    art.classList.replace('is-washing', 'wash-finished');
    start.parentElement.hidden = true;
    actions.hidden = false;
    status.textContent = 'Носки выстираны';
    BookProgress.complete(8);
  }

  function checkShake(event) {
    const sample = event.acceleration?.x != null ? event.acceleration : event.accelerationIncludingGravity;
    if (!sample) return;
    const vector = [sample.x || 0, sample.y || 0, sample.z || 0];
    const change = previousMotion ? Math.hypot(...vector.map((value, i) => value - previousMotion[i])) : 0;
    previousMotion = vector;
    if (change < 16) return;
    const elapsed = event.timeStamp - lastImpulse;
    if (elapsed < 100) return;
    motionCount = elapsed > 650 ? 1 : motionCount + 1;
    lastImpulse = event.timeStamp;
    if (motionCount >= 3) runWash();
  }

  [hatch, bubble, start].forEach(target => target.addEventListener('click', runWash));
  window.addEventListener('devicemotion', checkShake);
});
