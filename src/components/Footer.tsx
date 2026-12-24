import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/integrations/supabase/client";
import { SocialIcon } from "@/components/icons";
import { useStoreInfo } from "@/hooks/use-store-info";
import { formatPhone, telHref, whatsappHref } from "@/lib/format";

interface SocialLink {
  id: string;
  platform: string;
  url: string;
  icon_name: string;
  is_active?: boolean;
}

const COLUMNS = [
  {
    title: "Shop",
    links: [
      { name: "Laptops", path: "/category/laptops" },
      { name: "Desktops", path: "/category/cpu-desktop" },
      { name: "Printers", path: "/category/printers" },
      { name: "Accessories", path: "/category/accessories" },
      { name: "All products", path: "/category/all" },
    ],
  },
  {
    title: "Company",
    links: [
      { name: "Repairs and services", path: "/services" },
      { name: "About us", path: "/about" },
      { name: "Blog", path: "/blog" },
      { name: "Careers", path: "/careers" },
      { name: "Contact", path: "/contact" },
    ],
  },
  {
    title: "Your account",
    links: [
      { name: "Sign in", path: "/login" },
      { name: "My orders", path: "/customer/orders" },
      { name: "Cart", path: "/cart" },
    ],
  },
];

export function Footer() {
  const store = useStoreInfo();
  const { data: links = [] } = useQuery({
    queryKey: ["social-media-links"],
    queryFn: async () => (await api.get("/social-links")) as SocialLink[],
    staleTime: 10 * 60 * 1000,
  });
  const social = links.filter((s) => s.is_active !== false);
  const phones = [store.phone, store.phone2].filter(Boolean);
  const link = "inline-flex min-h-10 items-center underline-offset-4 hover:underline";

  return (
    <footer data-chapter className="on-ink overflow-hidden bg-ink text-white">
      <div className="wrap pb-8 pt-14 lg:pt-20">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-8">
          <address className="space-y-1 text-xl not-italic lg:col-span-5 lg:text-2xl">
            {phones.map((p) => (
              <p key={p}><a href={telHref(p)} className={`${link} text-white tabular-nums`}>{formatPhone(p)}</a></p>
            ))}
            <p><a href={whatsappHref(store.whatsapp)} target="_blank" rel="noopener noreferrer" className={`${link} text-white`}>WhatsApp us</a></p>
            {store.email && <p><a href={`mailto:${store.email}`} className={`${link} break-all text-white`}>{store.email}</a></p>}
            <p className="max-w-[30ch] pt-3 text-lg leading-relaxed">{store.address}</p>
            <p className="text-lg text-ink-muted">{store.hours}</p>
            {store.phone3 && (
              <p className="pt-2 text-base text-ink-muted">
                Customer support: <a href={telHref(store.phone3)} className="text-white underline-offset-4 hover:underline">{formatPhone(store.phone3)}</a>
              </p>
            )}
          </address>
          <nav aria-label="Footer" className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-7">
            {COLUMNS.map((col) => (
              <div key={col.title}>
                <h2 className="mb-2 text-lg font-semibold">{col.title}</h2>
                <ul>
                  {col.links.map((l) => (
                    <li key={l.path}><Link to={l.path} className={`${link} text-ink-muted hover:text-white`}>{l.name}</Link></li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        {social.length > 0 && (
          <ul className="mt-10 flex flex-wrap gap-2">
            {social.map((s) => (
              <li key={s.id}>
                <a href={s.url} target="_blank" rel="noopener noreferrer" aria-label={s.platform}
                  className="flex h-11 w-11 items-center justify-center rounded-full bg-ink-soft hover:bg-ink-border">
                  <SocialIcon name={s.icon_name || s.platform.toLowerCase()} />
                </a>
              </li>
            ))}
          </ul>
        )}

        <Link to="/" aria-label={`${store.name}, home`} className="display mt-14 block whitespace-nowrap text-[18.5vw] leading-[0.95] text-white sm:text-[min(10.4vw,9.3rem)] lg:mt-20">
          Chauhan <br className="sm:hidden" />Computers
        </Link>
        <div className="mt-8 flex flex-wrap justify-between gap-3 text-sm text-ink-muted">
          <p>© {new Date().getFullYear()} {store.name}, Jaipur</p>
          <p>
            Designed by <a href="https://standalonecoders.com" target="_blank" rel="noopener noreferrer" className="text-white underline-offset-4 hover:underline">standalonecoders.com</a>
            <span aria-hidden="true"> · </span>
            <a href="https://github.com/Roastcoder" target="_blank" rel="noopener noreferrer" className="text-white underline-offset-4 hover:underline">GitHub</a>
          </p>
        </div>
      </div>
    </footer>
  );
}
