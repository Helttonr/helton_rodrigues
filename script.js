const menuButton = document.querySelector(".menu-toggle");
const navLinks = document.querySelector(".nav-links");

if (menuButton && navLinks) {
  menuButton.addEventListener("click", () => {
    const isOpen = menuButton.getAttribute("aria-expanded") === "true";
    menuButton.setAttribute("aria-expanded", String(!isOpen));
    menuButton.setAttribute("aria-label", isOpen ? "Abrir menu" : "Fechar menu");
    navLinks.classList.toggle("is-open", !isOpen);
  });

  navLinks.addEventListener("click", (event) => {
    if (event.target instanceof HTMLAnchorElement) {
      menuButton.setAttribute("aria-expanded", "false");
      menuButton.setAttribute("aria-label", "Abrir menu");
      navLinks.classList.remove("is-open");
    }
  });
}

const year = document.querySelector("#current-year");
if (year) {
  year.textContent = String(new Date().getFullYear());
}

const revealElements = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  revealElements.forEach((element) => revealObserver.observe(element));
} else {
  revealElements.forEach((element) => element.classList.add("is-visible"));
}

const heroArt = document.querySelector(".hero-art");
const artOrbits = heroArt ? Array.from(heroArt.querySelectorAll(".art-orbit")) : [];
const supportsHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (heroArt && artOrbits.length && supportsHover && !prefersReducedMotion) {
  const pull = { currentX: 0, currentY: 0, targetX: 0, targetY: 0, frame: 0 };

  const animateOrbits = () => {
    pull.currentX += (pull.targetX - pull.currentX) * 0.12;
    pull.currentY += (pull.targetY - pull.currentY) * 0.12;
    const settled = Math.abs(pull.targetX - pull.currentX) < 0.01 && Math.abs(pull.targetY - pull.currentY) < 0.01;

    if (settled) {
      pull.currentX = pull.targetX;
      pull.currentY = pull.targetY;
    }

    artOrbits.forEach((orbit, index) => {
      const strength = index === 0 ? 1 : 0.6;
      orbit.style.setProperty("--pull-x", `${pull.currentX * strength}%`);
      orbit.style.setProperty("--pull-y", `${pull.currentY * strength}%`);
    });

    if (settled) {
      pull.frame = 0;
      return;
    }

    pull.frame = requestAnimationFrame(animateOrbits);
  };

  const scheduleAnimation = () => {
    if (!pull.frame) {
      pull.frame = requestAnimationFrame(animateOrbits);
    }
  };

  heroArt.addEventListener("pointermove", (event) => {
    const bounds = heroArt.getBoundingClientRect();
    const pullX = ((event.clientX - bounds.left) / bounds.width - 0.5) * 0.14;
    const pullY = ((event.clientY - bounds.top) / bounds.height - 0.5) * 0.14;

    pull.targetX = pullX * 100;
    pull.targetY = pullY * 100;
    scheduleAnimation();
  }, { passive: true });

  heroArt.addEventListener("pointerleave", () => {
    pull.targetX = 0;
    pull.targetY = 0;
    scheduleAnimation();
  }, { passive: true });
}
