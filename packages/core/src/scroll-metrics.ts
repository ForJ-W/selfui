/** Shared geometry for React scroll areas and opaque-document DOM adapters. No DOM or external state. */
export function scrollMetrics(
  viewport: number,
  total: number,
  crossOverflow: boolean,
  position = 0,
) {
  // With both axes visible, stop 2px before the perpendicular 6px thumb.
  const track = Math.max(0, viewport - (crossOverflow ? 8 : 0));
  const size = Math.min(
    track,
    Math.max(28, (track * viewport) / Math.max(1, total)),
  );
  const maximum = Math.max(0, total - viewport);
  const travel = Math.max(0, track - size);
  const offset =
    maximum > 0
      ? (Math.max(0, Math.min(maximum, position)) * travel) / maximum
      : 0;
  return { maximum, size, travel, offset };
}
