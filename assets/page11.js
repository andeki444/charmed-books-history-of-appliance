const vacuumAssembly = openScene();
fitPieces(vacuumAssembly, {
  onFinish() {
    vacuumAssembly.showOriginal("vacuum-assembled.jpg");
    vacuumAssembly.status.textContent = "Пылесос собран! Можно читать дальше.";
    BookProgress.complete(11);
  }
});
