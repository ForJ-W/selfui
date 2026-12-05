// SelfUI DOM adapter for an isolated document (no React runtime required). Native scrolling remains
// responsible for wheel, touch, keyboard navigation and focus into view.
(function () {
  const root = document.documentElement;
  const area = document.scrollingElement;
  if (!area || root.hasAttribute("data-preview-scrollbars")) return;
  const rail = document.createElement("div");
  rail.setAttribute("data-preview-scrollbar-rail", "");
  rail.setAttribute("aria-hidden", "true");
  const thumbs = {};
  for (const axis of ["y", "x"]) {
    const thumb = document.createElement("span");
    thumb.setAttribute("data-preview-scrollbar-thumb", axis);
    rail.append(thumb);
    thumbs[axis] = thumb;
  }
  document.body.append(rail);
  root.setAttribute("data-preview-scrollbars", "");
  let frame = 0;
  let timer;
  let drag;
  const geometry = (axis) => {
    const vertical = axis === "y";
    const viewport = vertical ? root.clientHeight : root.clientWidth;
    const total = vertical ? area.scrollHeight : area.scrollWidth;
    const crossOverflow = vertical
      ? area.scrollWidth > root.clientWidth + 1
      : area.scrollHeight > root.clientHeight + 1;
    return scrollMetrics(viewport, total, crossOverflow);
  };
  const sync = () => {
    frame = 0;
    for (const axis of ["y", "x"]) {
      const { maximum, size, travel } = geometry(axis);
      const thumb = thumbs[axis];
      thumb.style.display = maximum > 1 ? "block" : "none";
      thumb.style[axis === "y" ? "height" : "width"] = size + "px";
      const offset =
        maximum > 0
          ? (Math.max(
              0,
              Math.min(
                maximum,
                axis === "y" ? area.scrollTop : area.scrollLeft,
              ),
            ) *
              travel) /
            maximum
          : 0;
      thumb.style.transform =
        axis === "y"
          ? `translate3d(0,${offset}px,0)`
          : `translate3d(${offset}px,0,0)`;
    }
  };
  const schedule = () => {
    if (!frame) frame = requestAnimationFrame(sync);
  };
  const markScrolling = () => {
    root.setAttribute("data-preview-scrolling", "");
    clearTimeout(timer);
    timer = setTimeout(() => {
      if (!drag) root.removeAttribute("data-preview-scrolling");
    }, 1200);
  };
  for (const axis of ["y", "x"]) {
    const thumb = thumbs[axis];
    thumb.addEventListener("pointerdown", (event) => {
      if (event.button !== 0) return;
      event.preventDefault();
      event.stopPropagation();
      const metrics = geometry(axis);
      drag = {
        axis,
        pointerId: event.pointerId,
        start: axis === "y" ? event.clientY : event.clientX,
        scroll: axis === "y" ? area.scrollTop : area.scrollLeft,
        ...metrics,
      };
      thumb.setPointerCapture?.(event.pointerId);
      markScrolling();
    });
    thumb.addEventListener("pointermove", (event) => {
      if (!drag || drag.axis !== axis || drag.pointerId !== event.pointerId)
        return;
      event.preventDefault();
      const delta = (axis === "y" ? event.clientY : event.clientX) - drag.start;
      const maximum = geometry(axis).maximum;
      const next = Math.max(
        0,
        Math.min(
          maximum,
          drag.scroll + (delta * drag.maximum) / Math.max(1, drag.travel),
        ),
      );
      if (axis === "y") area.scrollTop = next;
      else area.scrollLeft = next;
      sync();
    });
    const endDrag = (event) => {
      if (!drag || drag.pointerId !== event.pointerId) return;
      drag = undefined;
      if (thumb.hasPointerCapture?.(event.pointerId))
        thumb.releasePointerCapture(event.pointerId);
      markScrolling();
    };
    for (const event of ["pointerup", "pointercancel", "lostpointercapture"])
      thumb.addEventListener(event, endDrag);
  }
  document.addEventListener(
    "scroll",
    () => {
      sync();
      markScrolling();
    },
    { passive: true },
  );
  window.addEventListener("resize", schedule, { passive: true });
  window.addEventListener("load", schedule, { once: true });
  const resizeObserver =
    typeof ResizeObserver === "undefined" ? null : new ResizeObserver(schedule);
  resizeObserver?.observe(document.body);
  const mutations = new MutationObserver((records) => {
    if (records.some((record) => !rail.contains(record.target))) schedule();
  });
  mutations.observe(document.body, {
    subtree: true,
    childList: true,
    characterData: true,
    attributes: true,
  });
  sync();
})();
