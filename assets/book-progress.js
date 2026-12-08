/* Состояние заданий и правила перехода между страницами. */
const BookProgress = (() => {
  const chapters = { fridge: [2, 5], washer: [6, 9], vacuum: [10, 13], toaster: [14, 17] };
  const current = pageNumber(location.pathname.split('/').pop());
  const visited = new Set();

  function pageNumber(file) { return Number(file?.match(/^(\d+)\.html$/)?.[1]) || 1; }
  function chapter(page) {
    return Object.entries(chapters).find(([, [first, last]]) => first <= page && page <= last);
  }
  function read(key) {
    try { return localStorage.getItem(key) === 'true'; } catch { return false; }
  }
  function save(key) {
    try { localStorage.setItem(key, 'true'); } catch { /* Переход на текущей странице всё равно доступен. */ }
  }
  function finished(page) { return visited.has(page) || read('charmed_page_' + page); }
  function complete(page) {
    visited.add(page);
    save('charmed_page_' + page);
    const entry = chapter(page);
    if (entry) {
      const [name, [first, last]] = entry;
      const pages = Array.from({ length: last - first + 1 }, (_, index) => first + index);
      if (pages.every(finished)) save('done_' + name);
    }
    document.dispatchEvent(new Event('book-task-complete'));
  }
  function locked() { return Boolean(chapter(current)) && !finished(current); }
  function canGo(target) {
    if (!locked() || target <= current) return true;
    document.dispatchEvent(new Event('book-task-blocked'));
    return false;
  }
  return { pageNumber, complete, locked, canGo, studied: name => read('done_' + name) };
})();
