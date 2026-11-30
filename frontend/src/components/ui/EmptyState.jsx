import { PackageX } from "lucide-react";

export default function EmptyState({
  icon,
  title = "Nothing found",
  description = "Try adjusting your search or filter criteria.",
  action,
}) {
  return (
    <div className="empty-state">
      <div className="empty-state__icon">{icon || <PackageX size={26} />}</div>
      <h3>{title}</h3>
      <p>{description}</p>
      {action}
    </div>
  );
}
