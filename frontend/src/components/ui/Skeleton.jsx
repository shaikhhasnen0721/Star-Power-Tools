export default function Skeleton({ width = "100%", height = 16, borderRadius, className = "" }) {
  return (
    <div
      className={`skeleton ${className}`.trim()}
      style={{
        width,
        height: typeof height === "number" ? `${height}px` : height,
        ...(borderRadius ? { borderRadius } : {}),
      }}
      aria-hidden="true"
    />
  );
}
