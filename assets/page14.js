const toasterCircuit = openScene();
fitPieces(toasterCircuit, {
  onPlace(piece) {
    const connection = piece.dataset.piece;
    toasterCircuit.art.querySelector("[data-cord=" + connection + "]").classList.add("is-connected");
    toasterCircuit.art.querySelector("[data-glow=" + connection + "]").classList.add("is-hot");
  },
  onFinish() {
    toasterCircuit.showOriginal("toaster-connected.jpg");
    toasterCircuit.status.textContent = "Все три спирали нагрелись";
    BookProgress.complete(14);
  }
});
