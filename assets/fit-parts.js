/* Перетаскивание и установка деталей, без сценических ресурсов. */
function fitPieces(scene, { onPlace, onFinish }) {
  const { art, original, status, reset, instruction, showOriginal, getPosition, setPosition } = scene;
  const pieces = [...art.querySelectorAll('[data-piece]')];
  const slots = [...art.querySelectorAll('[data-slot]')];
  const startingStyles = pieces.map(piece => piece.style.cssText);
  let selected = null;
  let drag = null;
  let ignoreClick = false;
  let count = 0;

  function select(piece) {
    if (piece) original.hidden = true;
    selected = selected === piece ? null : piece;
    pieces.forEach(item => item.setAttribute('aria-pressed', String(item === selected)));
    slots.forEach(slot => slot.classList.toggle('is-target', slot.dataset.slot === selected?.dataset.piece));
    if (selected) {
      status.textContent = 'Выбрано: ' + selected.getAttribute('aria-label').toLowerCase() + '. Нажмите на место детали';
    } else if (piece) {
      status.textContent = instruction;
    }
  }

  function place(piece, slot) {
    if (!piece || slot.disabled) return;
    if (piece.dataset.piece !== slot.dataset.slot) {
      status.textContent = 'Эта деталь сюда не подходит. Выберите другой контур';
      return;
    }
    setPosition(piece, getPosition(slot));
    const width = slot.style.getPropertyValue('--w');
    if (width) piece.style.setProperty('--w', width);
    piece.classList.add('placed');
    piece.disabled = true;
    slot.disabled = true;
    count += 1;
    select(null);
    onPlace?.(piece);
    if (count === pieces.length) {
      onFinish();
      reset.focus({ preventScroll: true });
    } else {
      status.textContent = `Установлено ${count} из ${pieces.length}. Выберите следующую деталь`;
      pieces.find(item => !item.disabled).focus({ preventScroll: true });
    }
  }

  pieces.forEach(piece => {
    piece.addEventListener('click', (event) => {
      if (ignoreClick && event.detail) return;
      select(piece);
    });
    piece.addEventListener('pointerdown', (event) => {
      if (event.button !== 0 || !event.isPrimary || drag) return;
      ignoreClick = false;
      drag = { piece, id: event.pointerId, x: event.clientX, y: event.clientY, moved: false };
      piece.setPointerCapture(event.pointerId);
    });
    piece.addEventListener('pointermove', (event) => {
      if (drag?.id !== event.pointerId || drag.piece !== piece) return;
      const dx = event.clientX - drag.x;
      const dy = event.clientY - drag.y;
      if (!drag.moved && Math.hypot(dx, dy) < 4) return;
      if (!drag.moved) {
        drag.moved = true;
        if (selected !== piece) select(piece);
        piece.classList.add('dragging');
      }
      piece.style.transform = `translate(${dx}px, ${dy}px)`;
    });
    piece.addEventListener('pointerup', finishDrag);
    piece.addEventListener('lostpointercapture', finishDrag);
  });

  function finishDrag(event) {
    if (drag?.id !== event.pointerId) return;
    const { piece, moved } = drag;
    drag = null;
    piece.style.removeProperty('transform');
    piece.classList.remove('dragging');
    if (!moved) {
      // Быстрое касание после перетаскивания может не синтезировать click.
      if (event.type === 'pointerup' && event.pointerType === 'touch') {
        ignoreClick = true;
        select(piece);
      }
      return;
    }
    ignoreClick = true;
    if (event.type !== 'pointerup') return;
    const point = document.elementFromPoint(event.clientX, event.clientY);
    const slot = point?.closest('[data-slot]');
    if (slot && art.contains(slot)) {
      place(piece, slot);
    } else {
      status.textContent = 'Подведите деталь к отметке и отпустите';
    }
  }

  function activateSlot(slot) {
    if (selected) place(selected, slot);
    else status.textContent = 'Сначала выберите деталь';
  }

  slots.forEach(slot => {
    slot.addEventListener('pointerup', event => {
      if (event.pointerType !== 'touch' || ignoreClick) return;
      ignoreClick = true;
      activateSlot(slot);
    });
    slot.addEventListener('click', event => {
      if (!ignoreClick || !event.detail) activateSlot(slot);
    });
  });
  art.addEventListener('pointerdown', () => { ignoreClick = false; }, true);

  reset.addEventListener('click', () => {
    count = 0;
    select(null);
    pieces.forEach((piece, index) => {
      piece.style.cssText = startingStyles[index];
      piece.disabled = false;
      piece.classList.remove('placed');
    });
    slots.forEach(slot => { slot.disabled = false; });
    art.querySelectorAll('.is-hot, .is-connected').forEach(item => item.classList.remove('is-hot', 'is-connected'));
    showOriginal();
    status.textContent = instruction;
  });
}
