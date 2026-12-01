const welcomeScreen = document.querySelector(".welcome-screen");
const welcomePageLink = document.querySelector(".welcome-page-link");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

const particleCanvas = welcomeScreen.querySelector(".welcome-particle-field");
const particleContext = particleCanvas.getContext("2d");
if (particleContext) {
  const pointer = { x: -1000, y: -1000 };
  let particles = [];
  let streak = null;
  let frame = 0;
  let previousTime = 0;

  const resizeParticleField = () => {
    const bounds = welcomeScreen.getBoundingClientRect();
    const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
    particleCanvas.width = Math.round(bounds.width * ratio);
    particleCanvas.height = Math.round(bounds.height * ratio);
    particleContext.setTransform(ratio, 0, 0, ratio, 0, 0);
    particles = Array.from({ length: Math.min(140, Math.max(48, Math.round(bounds.width * bounds.height / 15000))) }, () => ({
      x: Math.random() * bounds.width,
      y: Math.random() * bounds.height,
      driftX: (Math.random() - .5) * .16,
      driftY: (Math.random() - .5) * .16,
      radius: Math.random() * 1.2 + .35,
      phase: Math.random() * Math.PI * 2
    }));
    drawParticleField(0, bounds.width, bounds.height);
  };

  const drawParticleField = (time, width, height) => {
    particleContext.clearRect(0, 0, width, height);
    const motionScale = reducedMotion.matches ? 0 : 1;
    const elapsed = Math.min(time - previousTime || 16, 40) / 16;
    previousTime = time;

    for (const particle of particles) {
      particle.x = (particle.x + particle.driftX * elapsed * motionScale + width) % width;
      particle.y = (particle.y + particle.driftY * elapsed * motionScale + height) % height;
    }

    for (let i = 0; i < particles.length; i++) {
      const particle = particles[i];
      for (let j = i + 1; j < particles.length; j++) {
        const neighbor = particles[j];
        const dx = particle.x - neighbor.x;
        const dy = particle.y - neighbor.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        if (distance < 118) {
          particleContext.strokeStyle = `rgba(184, 204, 255, ${(1 - distance / 118) * .12})`;
          particleContext.lineWidth = .7;
          particleContext.beginPath();
          particleContext.moveTo(particle.x, particle.y);
          particleContext.lineTo(neighbor.x, neighbor.y);
          particleContext.stroke();
        }
      }

      const twinkle = .2 + (Math.sin(time * .001 + particle.phase) + 1) * .2;
      particleContext.fillStyle = `rgba(220, 230, 255, ${twinkle})`;
      particleContext.beginPath();
      particleContext.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
      particleContext.fill();
    }

    if (motionScale && !streak && Math.random() < .003) {
      streak = { x: Math.random() * width, y: Math.random() * height * .6, age: 0 };
    }
    if (streak) {
      streak.age += elapsed * 16;
      const progress = streak.age / 900;
      if (progress >= 1) {
        streak = null;
      } else {
        const x = streak.x + progress * width * .28;
        const y = streak.y + progress * height * .12;
        const trail = particleContext.createLinearGradient(x - 90, y - 38, x, y);
        trail.addColorStop(0, "rgba(184, 204, 255, 0)");
        trail.addColorStop(1, `rgba(220, 230, 255, ${Math.sin(progress * Math.PI) * .65})`);
        particleContext.strokeStyle = trail;
        particleContext.lineWidth = 1.5;
        particleContext.beginPath();
        particleContext.moveTo(x - 90, y - 38);
        particleContext.lineTo(x, y);
        particleContext.stroke();
      }
    }

    if (pointer.x >= 0 && !reducedMotion.matches) {
      const glow = particleContext.createRadialGradient(pointer.x, pointer.y, 0, pointer.x, pointer.y, 170);
      glow.addColorStop(0, "rgba(94, 135, 255, .12)");
      glow.addColorStop(1, "rgba(94, 135, 255, 0)");
      particleContext.fillStyle = glow;
      particleContext.fillRect(pointer.x - 170, pointer.y - 170, 340, 340);
    }

  };

  const startParticleField = () => {
    if (reducedMotion.matches || document.hidden || frame) return;
    previousTime = 0;
    frame = window.requestAnimationFrame(draw);
  };

  const draw = (time) => {
    frame = 0;
    const bounds = welcomeScreen.getBoundingClientRect();
    drawParticleField(time, bounds.width, bounds.height);
    if (!reducedMotion.matches && !document.hidden) frame = window.requestAnimationFrame(draw);
  };

  resizeParticleField();
  startParticleField();
  window.addEventListener("resize", resizeParticleField, { passive: true });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && frame) {
      window.cancelAnimationFrame(frame);
      frame = 0;
    } else {
      startParticleField();
    }
  });
  reducedMotion.addEventListener?.("change", () => {
    if (reducedMotion.matches && frame) {
      window.cancelAnimationFrame(frame);
      frame = 0;
      resizeParticleField();
    } else {
      startParticleField();
    }
  });
  welcomeScreen.addEventListener("pointermove", (event) => {
    const bounds = welcomeScreen.getBoundingClientRect();
    pointer.x = event.clientX - bounds.left;
    pointer.y = event.clientY - bounds.top;
  }, { passive: true });
  welcomeScreen.addEventListener("pointerleave", () => {
    pointer.x = -1000;
    pointer.y = -1000;
  });
}

welcomePageLink.addEventListener("click", (event) => {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || reducedMotion.matches) return;

  event.preventDefault();
  if (welcomeScreen.classList.contains("is-opening")) return;

  const originX = event.detail > 0 ? event.clientX : window.innerWidth / 2;
  const originY = event.detail > 0 ? event.clientY : window.innerHeight / 2;
  welcomeScreen.style.setProperty("--portal-x", `${originX}px`);
  welcomeScreen.style.setProperty("--portal-y", `${originY}px`);
  welcomeScreen.classList.add("is-opening");
  window.setTimeout(() => {
    const destination = new URL(welcomePageLink.href);
    destination.searchParams.set("x", String(Math.round(originX)));
    destination.searchParams.set("y", String(Math.round(originY)));
    window.location.assign(destination.href);
  }, 1500);
});

const welcomeVisual = welcomeScreen.querySelector(".welcome-visual");
if (!reducedMotion.matches && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
  welcomeScreen.addEventListener("pointermove", (event) => {
    const bounds = welcomeVisual.getBoundingClientRect();
    const x = (event.clientX - bounds.left - bounds.width / 2) / (bounds.width / 2);
    const y = (event.clientY - bounds.top - bounds.height / 2) / (bounds.height / 2);
    welcomeVisual.style.setProperty("--pointer-x", `${Math.max(-1, Math.min(1, x)) * 4}deg`);
    welcomeVisual.style.setProperty("--pointer-y", `${Math.max(-1, Math.min(1, y)) * -4}deg`);
  });

  welcomeScreen.addEventListener("pointerleave", () => {
    welcomeVisual.style.setProperty("--pointer-x", "0deg");
    welcomeVisual.style.setProperty("--pointer-y", "0deg");
  });
}
