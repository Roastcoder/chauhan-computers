import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { ChevronDown, Menu, Phone, Search, ShoppingBag, User } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { useCart } from "@/lib/cart";
import { accessorySubtypes, categories } from "@/lib/data";
import { LAPTOP_SLUGS } from "@/lib/catalog";
import { formatPhone, telHref } from "@/lib/format";
import { useChapterColours } from "@/hooks/use-chapter";
import { useStoreInfo } from "@/hooks/use-store-info";
import { Logo } from "@/components/Logo";
import { SearchOverlay } from "@/components/SearchOverlay";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

const MENUS = {
  Laptops: [
    { name: "All laptops", path: "/category/laptops" },
    ...categories.filter((c) => LAPTOP_SLUGS.includes(c.slug)).map((c) => ({ name: c.name, path: `/category/${c.slug}` })),
  ],
  Accessories: [
    { name: "All accessories", path: "/category/accessories" },
    ...accessorySubtypes.map((s) => ({ name: s.label, path: `/category/${s.value}` })),
  ],
};

const LINKS: { name: string; path?: string; menu?: keyof typeof MENUS }[] = [
  { name: "Laptops", menu: "Laptops" },
  { name: "Desktops", path: "/category/cpu-desktop" },
  { name: "Printers", path: "/category/printers" },
  { name: "Accessories", menu: "Accessories" },
  { name: "Repairs", path: "/services" },
  { name: "Contact", path: "/contact" },
];

const link = "inline-flex min-h-11 items-center gap-1 text-[15px] font-medium underline-offset-[6px] hover:underline";
const icon = "relative flex h-11 w-11 items-center justify-center rounded-full hover:opacity-70";

export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const { pathname } = useLocation();
  const { count } = useCart();
  const { user, role, signOut } = useAuth();
  const store = useStoreInfo();
  const field = useChapterColours();
  const account = user ? { name: "My account", path: `/${role || "customer"}` } : { name: "Sign in", path: "/login" };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((o) => !o);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => setMenuOpen(false), [pathname]);

  return (
    <header className="sticky top-0 z-50 transition-colors duration-300 [&_:focus-visible]:outline-current" style={field}>
      <div className="wrap flex h-16 items-center justify-between gap-4 lg:h-[72px]">
        <Link to="/" aria-label="Chauhan Computers, home" className="min-w-0 rounded-full"><Logo /></Link>

        <nav aria-label="Main" className="hidden items-center gap-6 lg:flex xl:gap-8">
          {LINKS.map((l) =>
            l.menu ? (
              <DropdownMenu key={l.name} modal={false}>
                <DropdownMenuTrigger className={`${link} group`}>
                  {l.name}
                  <ChevronDown className="h-4 w-4 transition-transform group-data-[state=open]:rotate-180" aria-hidden="true" />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" sideOffset={8} className={`rounded-lg p-2 ${l.menu === "Accessories" ? "grid w-[26rem] grid-cols-2" : "w-56"}`}>
                  {MENUS[l.menu].map((m) => (
                    <DropdownMenuItem key={m.path} asChild className="min-h-11 rounded-md px-3 text-[15px] font-medium">
                      <Link to={m.path}>{m.name}</Link>
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <NavLink key={l.name} to={l.path!} className={({ isActive }) => `${link} ${isActive ? "underline" : ""}`}>{l.name}</NavLink>
            ),
          )}
        </nav>

        <div className="flex shrink-0 items-center gap-0.5">
          <button type="button" className={icon} onClick={() => setSearchOpen(true)} aria-label="Search products" title="Search (Ctrl K)">
            <Search className="h-5 w-5" aria-hidden="true" />
          </button>
          <Link to={account.path} className={`${icon} hidden sm:flex`} aria-label={account.name} title={account.name}>
            <User className="h-5 w-5" aria-hidden="true" />
          </Link>
          <Link to="/cart" className={icon} aria-label={count ? `Cart, ${count} item${count > 1 ? "s" : ""}` : "Cart, empty"}>
            <ShoppingBag className="h-5 w-5" aria-hidden="true" />
            {count > 0 && (
              <span className="absolute right-0.5 top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full px-1 text-xs font-semibold tabular-nums"
                style={{ backgroundColor: field.color, color: field.backgroundColor }}>
                {count > 99 ? "99+" : count}
              </span>
            )}
          </Link>

          <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
            <SheetTrigger className={`${icon} lg:hidden`} aria-label="Open menu"><Menu className="h-6 w-6" aria-hidden="true" /></SheetTrigger>
            <SheetContent side="right" aria-describedby={undefined} className="on-ink flex w-full flex-col overflow-y-auto border-0 bg-ink p-0 text-white sm:max-w-md">
              <SheetTitle className="flex h-16 shrink-0 items-center px-4 text-white"><Logo /></SheetTitle>
              <nav aria-label="Main" className="flex-1 px-4 pb-6">
                <ul>
                  {LINKS.map((l) => (
                    <li key={l.name}>
                      {l.menu ? (
                        <details className="group">
                          <summary className="flex min-h-14 list-none items-center justify-between font-display text-3xl font-medium tracking-tight [&::-webkit-details-marker]:hidden">
                            {l.name}
                            <ChevronDown className="h-6 w-6 transition-transform group-open:rotate-180" aria-hidden="true" />
                          </summary>
                          <ul className="pb-3">
                            {MENUS[l.menu].map((m) => (
                              <li key={m.path}><Link to={m.path} onClick={() => setMenuOpen(false)} className="flex min-h-11 items-center text-lg text-ink-muted">{m.name}</Link></li>
                            ))}
                          </ul>
                        </details>
                      ) : (
                        <Link to={l.path!} onClick={() => setMenuOpen(false)} className="flex min-h-14 items-center font-display text-3xl font-medium tracking-tight">{l.name}</Link>
                      )}
                    </li>
                  ))}
                </ul>
                <ul className="mt-4 grid grid-cols-2 border-t border-ink-border pt-4">
                  {[{ name: "About us", path: "/about" }, { name: "Blog", path: "/blog" }, { name: "Careers", path: "/careers" }, account].map((l) => (
                    <li key={l.name}><Link to={l.path} onClick={() => setMenuOpen(false)} className="flex min-h-11 items-center text-lg text-ink-muted">{l.name}</Link></li>
                  ))}
                  {user && (
                    <li><button type="button" onClick={() => { signOut(); setMenuOpen(false); }} className="flex min-h-11 items-center text-lg text-ink-muted">Sign out</button></li>
                  )}
                </ul>
              </nav>
              <div className="safe-area-bottom p-4">
                <Button asChild size="lg" className="w-full bg-white text-ink hover:bg-white/90">
                  <a href={telHref(store.phone)}><Phone aria-hidden="true" /> Call {formatPhone(store.phone)}</a>
                </Button>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
      <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />
    </header>
  );
}
