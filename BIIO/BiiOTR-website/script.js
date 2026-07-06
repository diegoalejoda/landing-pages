// Numero de WhatsApp de BiiO (formato internacional sin +): +57 317 0712751
const WHATSAPP_NUMBER = "573170712751";
const WHATSAPP_DEFAULT_MESSAGE = "Hola BiiO, quiero reservar un room de entrenamiento.";

const header = document.querySelector("[data-header]");
const navToggle = document.querySelector(".nav-toggle");
const filterButtons = document.querySelectorAll("[data-filter]");
const scheduleTable = document.querySelector(".schedule-table");

if (window.lucide) {
  window.lucide.createIcons();
}

// Redirige anclas y rutas antiguas a las paginas nuevas ("#cubos" era el ancla del sitio de una sola pagina)
const legacyHashPages = { "#cubos": "rooms.html", "#plataforma": "plataforma.html" };
if (legacyHashPages[window.location.hash] && !document.querySelector(window.location.hash)) {
  window.location.replace(legacyHashPages[window.location.hash]);
}

document.querySelectorAll("[data-wa]").forEach((link) => {
  const message = link.dataset.waText || WHATSAPP_DEFAULT_MESSAGE;
  link.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
  link.target = "_blank";
  link.rel = "noopener";
});

navToggle?.addEventListener("click", () => {
  const isOpen = header.classList.toggle("is-open");
  navToggle.setAttribute("aria-expanded", String(isOpen));
});

document.querySelectorAll(".site-nav a").forEach((link) => {
  link.addEventListener("click", () => {
    header.classList.remove("is-open");
    navToggle?.setAttribute("aria-expanded", "false");
  });
});

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const selected = button.dataset.filter;

    filterButtons.forEach((item) => item.classList.toggle("is-active", item === button));
    scheduleTable.classList.toggle("is-filtering", selected !== "all");

    scheduleTable.querySelectorAll("td[data-rate]").forEach((cell) => {
      cell.classList.toggle("is-selected", selected !== "all" && cell.dataset.rate === selected);
    });
  });
});

/* ---------- Motion ---------- */

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Header solidifies after scrolling past the fold
const onScroll = () => {
  header?.classList.toggle("is-scrolled", window.scrollY > 40);
};
onScroll();
window.addEventListener("scroll", onScroll, { passive: true });

// Scroll-reveal for [data-reveal] elements
const revealEls = document.querySelectorAll("[data-reveal]");
if (reduceMotion || !("IntersectionObserver" in window)) {
  revealEls.forEach((el) => el.classList.add("is-visible"));
} else {
  const revealObserver = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.16, rootMargin: "0px 0px -8% 0px" }
  );
  revealEls.forEach((el) => revealObserver.observe(el));
}

// Count-up for [data-count] numbers
const formatCount = (value, suffix) => `${value.toLocaleString("es-CO")}${suffix}`;
const countEls = document.querySelectorAll("[data-count]");
if (reduceMotion || !("IntersectionObserver" in window)) {
  countEls.forEach((el) => {
    el.textContent = formatCount(Number(el.dataset.count), el.dataset.suffix || "");
  });
} else {
  const countObserver = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const target = Number(el.dataset.count);
        const suffix = el.dataset.suffix || "";
        const prefix = el.dataset.prefix || "";
        const duration = 1200;
        const start = performance.now();
        const step = (now) => {
          const p = Math.min((now - start) / duration, 1);
          const eased = 1 - Math.pow(1 - p, 3);
          el.textContent = prefix + formatCount(Math.round(target * eased), suffix);
          if (p < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
        obs.unobserve(el);
      });
    },
    { threshold: 0.5 }
  );
  countEls.forEach((el) => countObserver.observe(el));
}

// Subtle parallax on the hero background image
const heroMedia = document.querySelector(".hero-media");
if (heroMedia && !reduceMotion) {
  let ticking = false;
  window.addEventListener(
    "scroll",
    () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const offset = Math.min(window.scrollY, window.innerHeight);
        heroMedia.style.transform = `scale(1.08) translateY(${offset * 0.12}px)`;
        ticking = false;
      });
    },
    { passive: true }
  );
}
