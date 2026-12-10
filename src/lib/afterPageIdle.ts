export function afterPageIdle(callback: () => void) {
  let cancel: (() => void) | undefined;

  function schedule() {
    if (typeof window.requestIdleCallback === "function") {
      const id = window.requestIdleCallback(callback, { timeout: 1500 });
      cancel = () => window.cancelIdleCallback(id);
    } else {
      const id = window.setTimeout(callback, 150);
      cancel = () => window.clearTimeout(id);
    }
  }

  if (document.readyState === "complete") schedule();
  else window.addEventListener("load", schedule, { once: true });

  return () => {
    window.removeEventListener("load", schedule);
    cancel?.();
  };
}
