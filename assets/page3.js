document.addEventListener('DOMContentLoaded', () => {
  const coil = document.getElementById('coil');
  const waves = document.getElementById('waves');
  const snow = document.getElementById('snowflakes');
  const bubble = document.getElementById('bubble');
  const fridge = document.getElementById('old-fridge');
  const controls = document.querySelector('.cooling-controls');
  const microphone = document.getElementById('enable-microphone');
  const cooling = document.getElementById('boost-cooling');
  const progress = document.getElementById('cold-progress');
  const status = document.getElementById('cooling-progress');
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  let amount = 0;
  let stream;
  let context;
  let frame = 0;
  let announced = false;

  function stopMicrophone() {
    cancelAnimationFrame(frame);
    stream?.getTracks().forEach(track => track.stop());
    stream = null;
    if (context && context.state !== 'closed') context.close();
    context = null;
  }

  function cool(delta) {
    if (amount >= 100) return;
    amount = Math.min(100, amount + delta);
    const ratio = amount / 100;
    progress.value = Math.round(amount);
    coil.style.filter = `brightness(${1 + ratio * .24}) saturate(${1 + ratio * .44})`;
    waves.style.opacity = ratio;
    snow.style.opacity = ratio;
    if (ratio > .45) {
      document.getElementById('dog-calm').style.opacity = '0';
      document.getElementById('dog-wind').style.opacity = '1';
      bubble.style.opacity = '0';
    }
    if (!announced) {
      status.textContent = 'Температура внутри снижается';
      announced = true;
    }
    if (amount === 100) {
      stopMicrophone();
      controls.hidden = true;
      status.textContent = 'Хладагент испаряется и забирает тепло из камеры';
      BookProgress.complete(3);
    }
  }

  const supported = Boolean(AudioContext && navigator.mediaDevices?.getUserMedia);
  microphone.hidden = !supported;
  if (!supported) status.textContent = 'Нажимайте на холодильник, чтобы охладить камеру';

  microphone.addEventListener('click', async () => {
    microphone.disabled = true;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (amount >= 100) { stopMicrophone(); return; }
      context = new AudioContext();
      const analyser = context.createAnalyser();
      analyser.fftSize = 128;
      context.createMediaStreamSource(stream).connect(analyser);
      const samples = new Uint8Array(analyser.frequencyBinCount);
      status.textContent = 'Подуйте в микрофон, чтобы охладить камеру';
      function listen() {
        analyser.getByteFrequencyData(samples);
        const volume = samples.reduce((sum, value) => sum + value, 0) / samples.length;
        if (volume > 18) cool(volume / 18);
        if (amount < 100) frame = requestAnimationFrame(listen);
      }
      frame = requestAnimationFrame(listen);
    } catch {
      stopMicrophone();
      microphone.hidden = true;
      status.textContent = 'Микрофон недоступен. Охладите камеру нажатием';
    }
  });
  [fridge, bubble, cooling].forEach(target => target.addEventListener('click', () => cool(35)));
  window.addEventListener('pagehide', stopMicrophone);
});
