const vacuumAssembly = openScene();
fitPieces(vacuumAssembly, {
  onFinish() {
    vacuumAssembly.showOriginal("vacuum-assembled.jpg");
    vacuumAssembly.status.textContent = "Пылесос собран";
    BookProgress.complete(11);
  }
});
