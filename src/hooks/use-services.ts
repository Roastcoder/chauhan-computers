import { services as fallbackServices } from "@/lib/data";
import { usePublicSetting } from "@/hooks/use-store-info";

export interface ServiceItem {
  id: string;
  name: string;
  description: string;
  image: string;
}

type Saved = { id?: string; name: string; description: string; image_url?: string; visible?: boolean };

/** Services from Admin > Services, or the built-in three until any are saved. */
export function useServices(): ServiceItem[] {
  const saved = usePublicSetting<Saved[]>("services_config", []);
  if (!Array.isArray(saved) || !saved.length) return fallbackServices;
  return saved
    .filter((s) => s.visible)
    .map((s, i) => ({ id: s.id || String(i), name: s.name, description: s.description, image: s.image_url || fallbackServices[i % fallbackServices.length].image }));
}
