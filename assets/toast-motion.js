function setToastShade(toast, progress, bread = 'white') {
  const shade = Math.min(1, Math.max(0, progress));
  const base = bread === 'rye' ? .86 : 1.18;
  toast.style.setProperty('--toast-sepia', .22 + shade * .56);
  toast.style.setProperty('--toast-saturation', 1.03 + shade * .32);
  toast.style.setProperty('--toast-brightness', base - shade * .49);
}

function lowerToast(toast, animate) {
  toast.classList.add('in-slot');
  return animate(toast, [
    { transform: 'translateY(0)' },
    { transform: 'translateY(104%)' }
  ], 280, 'ease-in-out').finished;
}

function raiseToast(toast, animate) {
  toast.classList.remove('in-slot');
  return animate(toast, [
    { transform: 'translateY(104%)', easing: 'ease-out' },
    { transform: 'translateY(-42%) rotate(-7deg)', offset: .56, easing: 'ease-in-out' },
    { transform: 'translateY(0) rotate(0deg)' }
  ], 520).finished;
}
