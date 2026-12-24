import { useQuery } from "@tanstack/react-query";
import { api } from "@/integrations/supabase/client";

export interface PublicSetting {
  key: string;
  // Settings are free-form JSON written from the admin panel.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  value: any;
}

export function usePublicSettings() {
  return useQuery({
    queryKey: ["public-settings"],
    queryFn: async () => (await api.get("/settings/public")) as PublicSetting[],
    staleTime: 10 * 60 * 1000,
  });
}

export function usePublicSetting<T>(key: string, fallback: T): T {
  const { data } = usePublicSettings();
  const value = data?.find((s) => s.key === key)?.value;
  return (value ?? fallback) as T;
}

const FALLBACK = {
  name: "Chauhan Computers",
  address: "B-5 A, Vaibhav Enclave, Near Indian Bank, Girdhar Marg, Malviya Nagar, Jaipur 302017",
  phone: "09509317543",
  phone2: "08559965655",
  phone3: "09376721157",
  whatsapp: "919509317543",
  hours: "Open daily until 9:00 PM",
  email: "",
  map_embed: "",
  about_text: "",
};

export type StoreInfo = typeof FALLBACK & { mapSrc: string; directionsHref: string };

function safeMapSrc(value: string): string {
  const src = value.match(/src=["']([^"']+)["']/)?.[1] || value;
  return /^https:\/\/(www|maps)\.google\.com\/(maps|)/.test(src) ? src : "";
}

/** Single source for address, phones and hours. Edited in Admin > Website. */
export function useStoreInfo(): StoreInfo {
  const saved = usePublicSetting<Partial<typeof FALLBACK>>("store_info", {});
  const info = { ...FALLBACK };
  for (const key of Object.keys(FALLBACK) as (keyof typeof FALLBACK)[]) {
    if (saved[key]) info[key] = String(saved[key]);
  }
  const place = encodeURIComponent(`${info.name}, ${info.address}`);
  return {
    ...info,
    mapSrc: safeMapSrc(info.map_embed) || `https://www.google.com/maps?q=${place}&output=embed`,
    directionsHref: `https://www.google.com/maps/search/?api=1&query=${place}`,
  };
}
