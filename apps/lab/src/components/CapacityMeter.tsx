export function CapacityMeter({
  label,
  value,
  total,
  display,
}: {
  label: string;
  value: number;
  total: number;
  display: string;
}) {
  const percent = total ? Math.min(100, Math.round((value / total) * 100)) : 0;
  return (
    <div className="capacity-meter">
      <div>
        <span>{label}</span>
        <span>{display}</span>
      </div>
      <div
        role="meter"
        aria-label={label}
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuetext={display}
        className={percent > 80 ? "warning" : ""}
      >
        <i style={{ transform: `scaleX(${percent / 100})` }} />
      </div>
    </div>
  );
}
