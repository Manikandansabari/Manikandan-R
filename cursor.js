(() => {
  const customCursor = document.querySelector(".custom-cursor");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");

  if (customCursor) {
    let targetX = -100;
    let targetY = -100;
    let ringX = -100;
    let ringY = -100;
    let orbitX = -100;
    let orbitY = -100;
    let trailX = -100;
    let trailY = -100;
    let cursorFrame = 0;
    let cursorEnabled = false;

    const setCursorPosition = () => {
      customCursor.style.setProperty("--cursor-ring-x", `${ringX}px`);
      customCursor.style.setProperty("--cursor-ring-y", `${ringY}px`);
      customCursor.style.setProperty("--cursor-orbit-x", `${orbitX}px`);
      customCursor.style.setProperty("--cursor-orbit-y", `${orbitY}px`);
      customCursor.style.setProperty("--cursor-trail-x", `${trailX}px`);
      customCursor.style.setProperty("--cursor-trail-y", `${trailY}px`);
    };

    const animateCursor = () => {
      cursorFrame = 0;
      ringX += (targetX - ringX) * .22;
      ringY += (targetY - ringY) * .22;
      orbitX += (targetX - orbitX) * .13;
      orbitY += (targetY - orbitY) * .13;
      trailX += (targetX - trailX) * .08;
      trailY += (targetY - trailY) * .08;
      setCursorPosition();

      const remaining = Math.max(Math.abs(targetX - trailX), Math.abs(targetY - trailY));
      if (remaining > .2 && !document.hidden) cursorFrame = window.requestAnimationFrame(animateCursor);
    };

    const updateCursorMode = () => {
      const enabled = finePointer.matches && !reducedMotion.matches;
      if (enabled === cursorEnabled) return;
      cursorEnabled = enabled;
      document.body.classList.toggle("has-custom-cursor", enabled);
      customCursor.classList.remove("is-visible", "is-pressed");
      if (!enabled && cursorFrame) {
        window.cancelAnimationFrame(cursorFrame);
        cursorFrame = 0;
      }
    };

    document.addEventListener("pointermove", (event) => {
      updateCursorMode();
      if (!cursorEnabled || event.pointerType === "touch") return;
      targetX = event.clientX;
      targetY = event.clientY;
      customCursor.style.setProperty("--cursor-x", `${targetX}px`);
      customCursor.style.setProperty("--cursor-y", `${targetY}px`);

      if (!customCursor.classList.contains("is-visible")) {
        ringX = orbitX = trailX = targetX;
        ringY = orbitY = trailY = targetY;
        setCursorPosition();
        customCursor.classList.add("is-visible");
      }

      if (!cursorFrame) cursorFrame = window.requestAnimationFrame(animateCursor);
    });
    document.addEventListener("pointerdown", (event) => {
      if (event.pointerType !== "touch" && finePointer.matches && !reducedMotion.matches) customCursor.classList.add("is-pressed");
    });
    window.addEventListener("pointerup", () => customCursor.classList.remove("is-pressed"));
    document.documentElement.addEventListener("pointerleave", () => customCursor.classList.remove("is-visible", "is-pressed"));
    window.addEventListener("blur", () => customCursor.classList.remove("is-visible", "is-pressed"));
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        customCursor.classList.remove("is-visible", "is-pressed");
        if (cursorFrame) {
          window.cancelAnimationFrame(cursorFrame);
          cursorFrame = 0;
        }
      }
    });
    reducedMotion.addEventListener?.("change", updateCursorMode);
    finePointer.addEventListener?.("change", updateCursorMode);
    updateCursorMode();
  }
})();
