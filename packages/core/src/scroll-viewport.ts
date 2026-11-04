/** Measure native content without counting our translated overlay as content. */
export function measureScrollViewport(area: HTMLElement, rail: HTMLElement) {
  const display = rail.style.getPropertyValue("display");
  const priority = rail.style.getPropertyPriority("display");
  // A translated absolute thumb contributes to scrollable overflow. When the
  // content shrinks below the current offset, measuring it in place feeds that
  // old offset back into scrollHeight and only lets the viewport shrink a few
  // pixels per frame. Exclude the overlay for one synchronous layout read.
  rail.style.setProperty("display", "none", "important");
  try {
    const clientHeight = area.clientHeight;
    const clientWidth = area.clientWidth;
    const scrollHeight = area.scrollHeight;
    const scrollWidth = area.scrollWidth;
    // The layout reads above let the browser clamp a now-invalid offset.
    // Do not reset a still-valid scroll position or intercept wheel input.
    return {
      clientHeight,
      clientWidth,
      scrollHeight,
      scrollWidth,
      scrollTop: area.scrollTop,
      scrollLeft: area.scrollLeft,
    };
  } finally {
    if (display) rail.style.setProperty("display", display, priority);
    else rail.style.removeProperty("display");
  }
}
