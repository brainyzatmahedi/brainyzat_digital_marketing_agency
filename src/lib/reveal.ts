import { isMotionPaused, useSceneStore } from "@/store/sceneStore";

const revealed = new WeakSet<HTMLElement>();

export const revealBootstrap = `(() => {
  try {
    if (location.hash || performance.getEntriesByType("navigation")[0]?.type !== "navigate" ||
        typeof IntersectionObserver !== "function" ||
        matchMedia("(prefers-reduced-motion: reduce)").matches ||
        JSON.parse(localStorage.getItem("bz-experience") || "null")?.motionPaused === true) return;
    const root = document.documentElement;
    const show = () => root.removeAttribute("data-reveal-intro");
    setTimeout(show, 2500);
    root.setAttribute("data-reveal-intro", "");
    document.addEventListener("focusin", show, { once: true });
  } catch {}
})();`;

export function startReveals(page: HTMLElement) {
  const root = document.documentElement;
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const stopIntro = () => root.removeAttribute("data-reveal-intro");
  const paused = () => motion.matches || isMotionPaused(useSceneStore.getState());

  if (paused() || typeof IntersectionObserver !== "function") {
    stopIntro();
    return;
  }

  const pending = new Set<HTMLElement>();
  const observer = new IntersectionObserver((entries) => {
    clearTimeout(watchdog);
    for (const { target, isIntersecting, intersectionRatio, boundingClientRect } of entries) {
      const threshold = Math.min(0.15, (innerHeight * 0.15) / boundingClientRect.height);
      if (isIntersecting && intersectionRatio >= threshold && target instanceof HTMLElement)
        finish(target, true);
    }
  }, { threshold: [0, 0.025, 0.05, 0.1, 0.15] });

  function finish(node: HTMLElement, animate = false) {
    if (!pending.delete(node)) return;
    revealed.add(node);
    observer.unobserve(node);
    if (animate) node.dataset.revealState = "shown";
    else delete node.dataset.revealState;
  }

  function showAll() {
    stopIntro();
    pending.forEach((node) => finish(node));
    for (const node of page.querySelectorAll<HTMLElement>('[data-reveal-state="shown"]'))
      delete node.dataset.revealState;
  }
  const watchdog = window.setTimeout(showAll, 2500);

  const candidates = new Map<HTMLElement, number>();
  for (const node of page.querySelectorAll<HTMLElement>("[data-reveal]")) {
    if (node.closest("[data-hero-intro], .inner-heading")) continue;
    if (node.dataset.reveal === "stagger") {
      Array.from(node.children).forEach((child, index) => {
        if (child instanceof HTMLElement)
          candidates.set(child, Math.min(index, 3) * 80);
      });
    } else if (!candidates.has(node)) {
      candidates.set(node, 0);
    }
  }

  // Read the positions before adding animation styles to the DOM.
  const belowFold = [...candidates].filter(([node]) => {
    if (revealed.has(node)) return false;
    if (node.getBoundingClientRect().top >= innerHeight) return true;
    revealed.add(node);
    return false;
  });
  for (const [node, delay] of belowFold) {
    if (delay) node.style.setProperty("--reveal-delay", `${delay}ms`);
    node.dataset.revealState = "pending";
    pending.add(node);
    observer.observe(node);
  }

  function showAnchor() {
    if (!location.hash) return;
    stopIntro();
    let anchor: HTMLElement | null;
    try {
      anchor = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    } catch {
      return;
    }
    if (anchor === page) return;
    pending.forEach((node) => {
      if (anchor?.contains(node) || (anchor && node.contains(anchor))) finish(node);
    });
  }

  function showFocus(event: FocusEvent) {
    if (!(event.target instanceof HTMLElement) || event.target === page) return;
    const focused = event.target;
    pending.forEach((node) => {
      if (node.contains(focused) || focused.contains(node)) finish(node);
    });
  }

  showAnchor();
  if (scrollY > innerHeight / 2) stopIntro();
  function syncMotion() {
    if (paused()) showAll();
  }
  const unsubscribe = useSceneStore.subscribe((state, previous) => {
    if (isMotionPaused(state) !== isMotionPaused(previous)) syncMotion();
  });
  motion.addEventListener("change", syncMotion);
  window.addEventListener("hashchange", showAnchor);
  page.addEventListener("focusin", showFocus);
  return () => {
    clearTimeout(watchdog);
    observer.disconnect();
    pending.forEach((node) => delete node.dataset.revealState);
    unsubscribe();
    motion.removeEventListener("change", syncMotion);
    window.removeEventListener("hashchange", showAnchor);
    page.removeEventListener("focusin", showFocus);
  };
}
