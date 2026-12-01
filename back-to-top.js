(() => {
  const backToTop = document.querySelector(".back-to-top-floating");
  if (!backToTop) return;

  const updateVisibility = () => {
    backToTop.classList.toggle("is-visible", window.scrollY > 280);
  };

  window.addEventListener("scroll", updateVisibility, { passive: true });
  updateVisibility();
})();
