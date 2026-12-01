const entryParams = new URLSearchParams(window.location.search);
const enteredFromWelcome = entryParams.get("entry") === "welcome";

if (enteredFromWelcome) {
  if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const getOrigin = (key, viewportSize) => {
      const value = entryParams.has(key) ? Number(entryParams.get(key)) : viewportSize / 2;
      return `${Number.isFinite(value) ? Math.min(viewportSize, Math.max(0, value)) : viewportSize / 2}px`;
    };

    document.documentElement.style.setProperty("--intro-origin-x", getOrigin("x", window.innerWidth));
    document.documentElement.style.setProperty("--intro-origin-y", getOrigin("y", window.innerHeight));
    document.documentElement.classList.add("is-intro-arrival");
    document.addEventListener("DOMContentLoaded", () => {
      document.querySelector(".intro-arrival").addEventListener("animationend", (event) => {
        if (event.target === event.currentTarget) document.documentElement.classList.remove("is-intro-arrival");
      }, { once: true });
    });
  }

  window.history.replaceState(null, "", window.location.pathname + window.location.hash);
} else {
  window.location.replace("index.html");
}
