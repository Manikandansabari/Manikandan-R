const menuButton = document.querySelector(".menu-toggle");
const navigation = document.querySelector(".site-nav");
const progressBar = document.querySelector(".scroll-progress span");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const portalDuration = 720;

document.querySelector("#current-year").textContent = String(new Date().getFullYear());

function closeMenu() {
  menuButton.setAttribute("aria-expanded", "false");
  navigation.classList.remove("is-open");
  document.body.classList.remove("menu-open");
}

menuButton.addEventListener("click", () => {
  const isOpen = menuButton.getAttribute("aria-expanded") === "true";
  menuButton.setAttribute("aria-expanded", String(!isOpen));
  navigation.classList.toggle("is-open", !isOpen);
  document.body.classList.toggle("menu-open", !isOpen);
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeMenu();
});

let navigationInProgress = false;

document.addEventListener("click", (event) => {
  const link = event.target.closest("a[href]");
  if (!link || link.classList.contains("skip-link") || link.hasAttribute("download") ||
      link.target && link.target !== "_self" || event.button !== 0 ||
      event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

  const destination = new URL(link.href, window.location.href);
  if (destination.origin !== window.location.origin) return;

  const isHashNavigation = destination.pathname === window.location.pathname &&
    destination.search === window.location.search && destination.hash.length > 0;
  const isPageNavigation = destination.pathname.endsWith(".html") &&
    destination.pathname !== window.location.pathname;
  if (!isHashNavigation && !isPageNavigation) return;

  const target = isHashNavigation
    ? document.getElementById(decodeURIComponent(destination.hash.slice(1)))
    : null;
  if (isHashNavigation && !target) return;

  closeMenu();
  if (reducedMotion.matches) return;
  event.preventDefault();
  if (navigationInProgress) return;

  const originX = event.detail > 0 ? event.clientX : window.innerWidth / 2;
  const originY = event.detail > 0 ? event.clientY : window.innerHeight / 2;
  document.documentElement.style.setProperty("--intro-origin-x", `${originX}px`);
  document.documentElement.style.setProperty("--intro-origin-y", `${originY}px`);
  navigationInProgress = true;
  const root = document.documentElement;
  root.classList.remove("is-intro-arrival");
  root.classList.add("is-page-transition");
  window.requestAnimationFrame(() => root.classList.add("is-page-covering"));

  window.setTimeout(() => {
    root.classList.remove("is-page-covering");
    if (target) {
      window.scrollTo({
        top: target.getBoundingClientRect().top + window.scrollY,
        behavior: "instant"
      });
      history.pushState(null, "", link.getAttribute("href"));
      root.classList.add("is-page-revealing");
      window.setTimeout(() => {
        root.classList.remove("is-page-transition", "is-page-revealing");
        root.style.removeProperty("--intro-origin-x");
        root.style.removeProperty("--intro-origin-y");
        navigationInProgress = false;
      }, portalDuration + 40);
    } else {
      window.location.assign(destination.href);
    }
  }, portalDuration + 40);
});

const revealElements = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.14 });

  revealElements.forEach((element) => revealObserver.observe(element));
} else {
  revealElements.forEach((element) => element.classList.add("is-visible"));
}

const navLinks = document.querySelectorAll('.site-nav a[href^="#"]:not(.nav-contact)');
const observedSections = [...navLinks]
  .map((link) => document.querySelector(link.getAttribute("href")))
  .filter(Boolean);

if ("IntersectionObserver" in window) {
  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      navLinks.forEach((link) => {
        if (link.getAttribute("href") === `#${entry.target.id}`) {
          link.setAttribute("aria-current", "location");
        } else {
          link.removeAttribute("aria-current");
        }
      });
    });
  }, { rootMargin: "-30% 0px -60% 0px" });

  observedSections.forEach((section) => sectionObserver.observe(section));
}

let scrollTicking = false;
window.addEventListener("scroll", () => {
  if (scrollTicking) return;
  scrollTicking = true;
  window.requestAnimationFrame(() => {
    const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = scrollableHeight > 0 ? window.scrollY / scrollableHeight : 0;
    progressBar.style.transform = `scaleX(${Math.min(1, Math.max(0, progress))})`;
    scrollTicking = false;
  });
}, { passive: true });
