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

  const waveCanvas = document.querySelector(".ambient-waves");
  const waveContext = waveCanvas ? waveCanvas.getContext("2d") : null;

  if (waveCanvas && waveContext) {
    const waveCount = 6;
    const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let canvasWidth = 0;
    let canvasHeight = 0;
    let animationFrame = 0;
    let lastFrameTime = 0;

    const drawWaves = (time = 0) => {
      waveContext.clearRect(0, 0, canvasWidth, canvasHeight);
      const spacing = canvasHeight / (waveCount + 1);
      const amplitude = Math.min(32, canvasHeight * 0.04);

      for (let index = 0; index < waveCount; index += 1) {
        const phase = time * 0.00008 * (index % 2 === 0 ? 1 : -0.75) + index * 0.8;
        const wavelength = canvasWidth / (1.15 + index * 0.08);

        waveContext.beginPath();
        for (let x = 0; x <= canvasWidth; x += 8) {
          const angle = (x / wavelength) * Math.PI * 2 + phase;
          const detail = Math.sin(angle * 2.4 - phase * 0.55 + index) * amplitude * 0.24;
          const y = spacing * (index + 1)
            + Math.sin(angle) * amplitude * (0.7 + (index % 3) * 0.15)
            + detail;

          if (x === 0) {
            waveContext.moveTo(x, y);
          } else {
            waveContext.lineTo(x, y);
          }
        }

        waveContext.strokeStyle = `rgba(181, 243, 109, ${0.08 + (index % 3) * 0.025})`;
        waveContext.lineWidth = 1;
        waveContext.stroke();
      }
    };

    const resizeCanvas = () => {
      const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.25);
      canvasWidth = window.innerWidth;
      canvasHeight = window.innerHeight;
      waveCanvas.width = Math.round(canvasWidth * pixelRatio);
      waveCanvas.height = Math.round(canvasHeight * pixelRatio);
      waveContext.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      drawWaves(lastFrameTime);
    };

    const animateWaves = (time) => {
      if (document.hidden) {
        animationFrame = 0;
        return;
      }

      if (time - lastFrameTime >= 1000 / 30) {
        lastFrameTime = time;
        drawWaves(time);
      }
      animationFrame = requestAnimationFrame(animateWaves);
    };

    const startAnimation = () => {
      if (!motionPreference.matches && !document.hidden && !animationFrame) {
        animationFrame = requestAnimationFrame(animateWaves);
      }
    };

    const stopAnimation = () => {
      if (animationFrame) {
        cancelAnimationFrame(animationFrame);
        animationFrame = 0;
      }
    };

    window.addEventListener("resize", resizeCanvas, { passive: true });
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        stopAnimation();
      } else {
        startAnimation();
      }
    });

    resizeCanvas();
    startAnimation();
  }
