// Each history entry owns its scroll position, even if the same list was opened twice.
const rails = ".home-offers-list, .home-experience-list, .filter-row, .card-matching-offers";

export function capturePosition(unit?: string) {
  const card = unit && document.querySelector(`[data-unit-id="${CSS.escape(unit)}"] .stay-info`);
  return {
    top: window.scrollY,
    anchor: card ? { unit, offset: card.getBoundingClientRect().top } : null,
    horizontal: Array.from(document.querySelectorAll(rails), (element) => element.scrollLeft),
  };
}

export function restorePosition(position?: ReturnType<typeof capturePosition>) {
  const main = document.querySelector("main");
  if (!main || !position) {
    window.scrollTo({ top: 0, behavior: "instant" });
    return;
  }
  const restore = () => {
    const anchor = position.anchor;
    const card = anchor && main.querySelector(`[data-unit-id="${CSS.escape(anchor.unit)}"] .stay-info`);
    const top =
      card && anchor ? window.scrollY + card.getBoundingClientRect().top - anchor.offset : position.top;
    if (Math.abs(window.scrollY - top) > 1) window.scrollTo({ top, behavior: "instant" });
    main.querySelectorAll(rails).forEach((rail, index) => {
      const left = position.horizontal[index];
      if (left !== undefined && rail.scrollLeft !== left) rail.scrollLeft = left;
    });
  };
  restore();
  // Account for lazy content, but never fight a guest who has started scrolling.
  const observer = new ResizeObserver(restore);
  observer.observe(main);
  const input = new AbortController();
  const stop = () => {
    observer.disconnect();
    input.abort();
  };
  for (const type of ["wheel", "touchstart", "pointerdown", "keydown"]) {
    window.addEventListener(type, stop, { passive: true, signal: input.signal });
  }
  const timeout = window.setTimeout(stop, 1800);
  return () => {
    window.clearTimeout(timeout);
    stop();
  };
}
