/** Read native scroll geometry without writing layout or scroll state. */
export function measureScrollViewport(viewport: HTMLElement) {
  return {
    clientHeight: viewport.clientHeight,
    clientWidth: viewport.clientWidth,
    scrollHeight: viewport.scrollHeight,
    scrollWidth: viewport.scrollWidth,
    scrollTop: viewport.scrollTop,
    scrollLeft: viewport.scrollLeft,
  };
}
