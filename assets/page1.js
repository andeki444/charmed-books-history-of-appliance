/* ==========================================================================
   page1.js — Интерактив комнаты
   ========================================================================== */
document.addEventListener('DOMContentLoaded', function () {
  'use strict';

  // Переходы по клику на бытовую технику
  var cover = document.querySelector('.cover-art');
  var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  var statusLabels = document.querySelectorAll('.appliance-status');
  document.querySelectorAll('.appliance').forEach(function (item) {
    item.addEventListener('click', function (event) {
      statusLabels.forEach(function (label) { label.classList.remove('visible'); });
      if (item.dataset.status) {
        document.getElementById(item.dataset.status).classList.add('visible');
        return;
      }
      if (reducedMotion.matches || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      if (cover.classList.contains('opening-story')) return;

      cover.classList.add('opening-story');
      setTimeout(function () {
        window.location.href = item.href;
      }, 500);
    });
  });
  window.addEventListener('pageshow', function () {
    cover.classList.remove('opening-story');
  });

  // Интерактив кошки и собаки
  var cat = document.getElementById('cat');
  if (cat) {
    cat.addEventListener('click', function () {
      if (reducedMotion.matches) return;
      cat.style.animation = 'none';
      cat.offsetHeight;
      cat.style.transform = 'translateY(-6px) rotate(-6deg)';
      setTimeout(function () {
        cat.style.transform = '';
        cat.style.animation = 'catTailMove 4.5s ease-in-out infinite';
      }, 250);
    });
  }

  var dog = document.getElementById('dog');
  if (dog) {
    dog.addEventListener('click', function () {
      if (reducedMotion.matches) return;
      dog.style.animation = 'none';
      dog.offsetHeight;
      dog.style.transform = 'scale(1.05)';
      setTimeout(function () {
        dog.style.transform = '';
        dog.style.animation = 'dogEarTwitch 5s ease-in-out infinite';
      }, 250);
    });
  }
  // Отмечаем пройденные истории на главной странице
  ['fridge', 'washer', 'vacuum', 'toaster'].forEach(function (key) {
    if (BookProgress.studied(key)) {
      var el = document.getElementById(key);
      if (el) {
        el.classList.add('tech-completed');
        // Создаем значок галочки над прибором
        var badge = document.createElement('div');
        badge.className = 'completed-badge';
        badge.textContent = '✓ Изучено';
        badge.style.left = (100 * el.offsetLeft / el.parentElement.clientWidth) + '%';
        badge.style.top = (100 * el.offsetTop / el.parentElement.clientHeight) + '%';
        el.after(badge);

        var shortcut = document.querySelector('.phone-stories [data-story="' + key + '"]');
        if (shortcut) {
          var status = document.createElement('span');
          status.className = 'phone-story-status';
          status.textContent = '✓ Изучено';
          shortcut.appendChild(status);
        }
      }
    }
  });

  // Перезагрузить сцену.
  window.addEventListener('keydown', function (e) {
    if (e.key === 'r' || e.key === 'R' || e.key === 'к' || e.key === 'К') {
      window.location.reload();
    }
  });
});
