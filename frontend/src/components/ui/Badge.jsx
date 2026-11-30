export default function Badge({ variant = "neutral", className = "", children }) {
  return <span className={`badge badge--${variant} ${className}`.trim()}>{children}</span>;
}
