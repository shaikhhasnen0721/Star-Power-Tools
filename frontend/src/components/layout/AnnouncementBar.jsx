import { useSettings } from "../../context/contexts";

export default function AnnouncementBar() {
  const { settings } = useSettings();

  if (!settings?.announcementText) return null;

  return (
    <div className="announcement-bar" role="region" aria-label="Announcement">
      {settings.announcementText}
    </div>
  );
}
