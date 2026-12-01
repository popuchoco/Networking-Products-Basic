// Shared DOM, SVG, animation, theme, and navigation primitives.
export const SVG_NS = "http://www.w3.org/2000/svg";
export const prefersReducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)",
);

export function setSvgMarkup(svg, markup) {
  const parsed = new DOMParser().parseFromString(
    `<svg xmlns="${SVG_NS}">${markup}</svg>`,
    "image/svg+xml",
  );
  if (parsed.querySelector("parsererror")) {
    console.error("Unable to render generated SVG markup.");
    return;
  }
  svg.replaceChildren(...Array.from(parsed.documentElement.childNodes));
}

export function appendIcon(parent, markup) {
  const parsed = new DOMParser().parseFromString(markup, "image/svg+xml");
  parent.append(document.importNode(parsed.documentElement, true));
}

export function setHtmlMarkup(container, markup) {
  const parsed = new DOMParser().parseFromString(markup, "text/html");
  container.replaceChildren(...Array.from(parsed.body.childNodes));
}

export function createTimeline() {
  let timer = null;
  let generation = 0;

  return {
    cancel() {
      if (timer !== null) window.clearTimeout(timer);
      timer = null;
      generation += 1;
    },
    start(steps, onComplete = () => {}) {
      this.cancel();
      const activeGeneration = generation;
      let index = 0;

      const runNext = () => {
        if (activeGeneration !== generation) return;
        if (index >= steps.length) {
          timer = null;
          onComplete();
          return;
        }

        const step = steps[index++];
        timer = window.setTimeout(
          () => {
            if (activeGeneration !== generation) return;
            step.run();
            runNext();
          },
          prefersReducedMotion.matches ? 0 : step.delay,
        );
      };

      runNext();
    },
  };
}

function applyTheme(theme) {
  const dark = theme === "dark";
  document.documentElement.dataset.theme = dark ? "dark" : "light";
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute("content", dark ? "#0d1b29" : "#12283a");
  const toggle = document.getElementById("theme-toggle");
  toggle?.setAttribute("aria-pressed", String(dark));
  if (toggle) toggle.textContent = dark ? "淺色模式" : "深色模式";
}

export function initializeTheme() {
  let savedTheme = null;
  try {
    savedTheme = window.localStorage.getItem("network-field-guide-theme");
  } catch {
    // Storage may be unavailable in private browsing; follow the system preference.
  }
  applyTheme(
    savedTheme ||
      (window.matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light"),
  );

  document.getElementById("theme-toggle")?.addEventListener("click", () => {
    const theme =
      document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    applyTheme(theme);
    try {
      window.localStorage.setItem("network-field-guide-theme", theme);
    } catch {
      // The selected theme still applies for this page view.
    }
  });
}

export function initializeNavigation() {
  const toggle = document.getElementById("nav-toggle");
  const nav = document.getElementById("primary-nav");
  if (!toggle || !nav) return;

  const setOpen = (open) => {
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "關閉章節導覽" : "開啟章節導覽");
    nav.classList.toggle("is-open", open);
  };

  toggle.addEventListener("click", () => {
    setOpen(toggle.getAttribute("aria-expanded") !== "true");
  });
  nav
    .querySelectorAll("a")
    .forEach((link) => link.addEventListener("click", () => setOpen(false)));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && nav.classList.contains("is-open")) {
      setOpen(false);
      toggle.focus();
    }
  });
  window.addEventListener("resize", () => {
    if (window.innerWidth > 1100) setOpen(false);
  });

  if ("IntersectionObserver" in window) {
    const links = Array.from(nav.querySelectorAll('a[href^="#"]'));
    const sections = links
      .map((link) => document.querySelector(link.getAttribute("href")))
      .filter(Boolean);
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort(
            (a, b) => a.boundingClientRect.top - b.boundingClientRect.top,
          )[0];
        if (!visible) return;
        links.forEach((link) => {
          if (link.getAttribute("href") === `#${visible.target.id}`) {
            link.setAttribute("aria-current", "location");
          } else {
            link.removeAttribute("aria-current");
          }
        });
      },
      { rootMargin: "-15% 0px -72% 0px" },
    );
    sections.forEach((section) => observer.observe(section));
  }
}
