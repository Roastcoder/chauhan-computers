import { Link } from "react-router-dom";
import { usePublicSetting } from "@/hooks/use-store-info";

/** Announcement strip. Text, link and visibility are edited in Admin > Website. */
export function StoreInfoBar() {
  const { text, visible, link } = usePublicSetting<{ text?: string; visible?: boolean; link?: string }>("announcement_config", {});
  if (!visible || !text) return null;
  const body = "block px-4 py-2.5 text-center text-sm font-medium";
  return (
    <div className="on-ink bg-ink text-white">
      {link?.startsWith("/") ? (
        <Link to={link} className={`${body} underline-offset-4 hover:underline`}>{text}</Link>
      ) : link && /^https?:\/\//.test(link) ? (
        <a href={link} target="_blank" rel="noopener noreferrer" className={`${body} underline-offset-4 hover:underline`}>{text}</a>
      ) : (
        <p className={body}>{text}</p>
      )}
    </div>
  );
}
