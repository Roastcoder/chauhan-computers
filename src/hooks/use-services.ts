import { services as fallbackServices } from "@/lib/data";
import { usePublicSetting } from "@/hooks/use-store-info";

export interface ServiceItem {
  id: string;
  name: string;
  description: string;
  image: string;
}

type Saved = { id?: string; name: string; description: string; image_url?: string; visible?: boolean };

/**
 * Built-in photos are matched by service, not by saved link: the build renames
 * those files, so a link saved from an earlier build would no longer load.
 */
export function serviceImage(id: string | undefined, url: string | undefined): string {
  if (url && !/^\/(assets|src)\//.test(url)) return url;
  return (fallbackServices.find((s) => s.id === id) || fallbackServices[0]).image;
}

/** Services from Admin > Services, or the built-in three until any are saved. */
export function useServices(): ServiceItem[] {
  const saved = usePublicSetting<Saved[]>("services_config", []);
  if (!Array.isArray(saved) || !saved.length) return fallbackServices;
  return saved
    .filter((s) => s.visible)
    .map((s, i) => ({ id: s.id || String(i), name: s.name, description: s.description, image: serviceImage(s.id, s.image_url) }));
}
