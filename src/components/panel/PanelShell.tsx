import { useEffect, useRef, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { LogOut, Menu, Store, type LucideIcon } from "lucide-react";
import { Logo } from "@/components/Logo";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { useAuth } from "@/lib/auth";
import { cn } from "@/lib/utils";

export interface PanelNavItem {
  icon: LucideIcon;
  label: string;
  path: string;
  badge?: number;
  /** Shown in the bottom bar on phones. */
  pinned?: boolean;
}

export interface PanelNavGroup {
  label?: string;
  items: PanelNavItem[];
}

interface Props {
  title: string;
  home: string;
  groups: PanelNavGroup[];
}

function Count({ value }: { value?: number }) {
  if (!value) return null;
  return (
    <span className="ml-auto rounded-full bg-destructive px-2 py-0.5 text-xs font-semibold tabular-nums text-white">
      {value > 99 ? "99+" : value}<span className="sr-only"> unread</span>
    </span>
  );
}

function SidebarBody({ title, home, groups }: Props) {
  const { profile, signOut } = useAuth();
  const link = "flex min-h-11 items-center gap-3 rounded-full px-4 text-sm font-medium lg:min-h-9";
  const iconLink = "flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-muted-foreground hover:bg-sidebar-accent hover:text-foreground lg:h-9 lg:w-9";
  const nav = useRef<HTMLElement>(null);
  const { pathname } = useLocation();
  useEffect(() => {
    nav.current?.querySelector('[aria-current="page"]')?.scrollIntoView({ block: "nearest" });
  }, [pathname]);
  return (
    <>
      <div className="px-5 pb-2 pt-4">
        <Link to={home} className="block"><Logo className="[&>span]:text-[1.05rem]" /></Link>
        <p className="mt-1 text-sm text-muted-foreground">{title}</p>
      </div>
      <nav ref={nav} aria-label={title} className="flex-1 space-y-4 overflow-y-auto px-3 py-2">
        {groups.map((group, i) => (
          <div key={group.label || i}>
            {group.label && <p className="px-4 pb-1.5 text-xs font-medium text-muted-foreground">{group.label}</p>}
            <ul className="space-y-0.5">
              {group.items.map((item) => (
                <li key={item.path}>
                  <NavLink to={item.path} end={item.path === home}
                    className={({ isActive }) => cn(link, isActive ? "bg-ink text-white" : "text-muted-foreground hover:bg-sidebar-accent hover:text-foreground")}>
                    <item.icon className="h-[18px] w-[18px] shrink-0" strokeWidth={1.75} aria-hidden="true" />
                    {item.label}
                    <Count value={item.badge} />
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>
      <div className="flex items-center gap-1 border-t py-3 pl-5 pr-3">
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold">{profile?.full_name || "Signed in"}</p>
          <p className="truncate text-xs text-muted-foreground">{profile?.email}</p>
        </div>
        <Link to="/" aria-label="Go to the shop" title="Go to the shop" className={iconLink}><Store className="h-[18px] w-[18px]" strokeWidth={1.75} /></Link>
        <button type="button" onClick={signOut} aria-label="Sign out" title="Sign out" className={iconLink}><LogOut className="h-[18px] w-[18px]" strokeWidth={1.75} /></button>
      </div>
    </>
  );
}

export function PanelShell(props: Props) {
  const { home, groups } = props;
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  useEffect(() => setOpen(false), [pathname]);

  const items = groups.flatMap((g) => g.items);
  const pinned = items.some((i) => i.pinned) ? items.filter((i) => i.pinned) : items.slice(0, 5);
  const hasMore = pinned.length < items.length;
  const tab = "relative flex min-h-14 flex-1 flex-col items-center justify-center gap-1 text-xs font-medium";

  return (
    <div className="min-h-screen bg-canvas">
      <a href="#panel-main" className="sr-only z-50 rounded-full bg-ink px-4 py-2 text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4">Skip to content</a>
      <aside className="fixed inset-y-3 left-3 hidden w-64 flex-col overflow-hidden rounded-lg border border-foreground/[0.05] bg-sidebar shadow-ambient lg:flex">
        <SidebarBody {...props} />
      </aside>

      <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b bg-background px-4 lg:hidden">
        <Link to={home}><Logo /></Link>
        <button type="button" onClick={() => setOpen(true)} aria-label="Open menu" className="-mr-2 flex h-11 w-11 items-center justify-center rounded-full hover:bg-accent">
          <Menu className="h-6 w-6" strokeWidth={1.75} />
        </button>
      </header>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="left" className="flex w-[19rem] max-w-[85vw] flex-col gap-0 p-0">
          <SheetTitle className="sr-only">Menu</SheetTitle>
          <SheetDescription className="sr-only">Pages in the {props.title.toLowerCase()}</SheetDescription>
          <SidebarBody {...props} />
        </SheetContent>
      </Sheet>

      <main id="panel-main" className="px-4 pb-28 pt-6 lg:ml-[17.5rem] lg:px-8 lg:pb-16 lg:pt-10">
        <div className="mx-auto max-w-[1240px]"><Outlet /></div>
      </main>

      <nav aria-label="Quick links" className="safe-area-bottom fixed inset-x-0 bottom-0 z-30 flex border-t bg-background lg:hidden">
        {pinned.map((item) => (
          <NavLink key={item.path} to={item.path} end={item.path === home}
            className={({ isActive }) => cn(tab, isActive ? "text-foreground" : "text-muted-foreground")}>
            {({ isActive }) => (
              <>
                <span className={cn("flex h-7 w-12 items-center justify-center rounded-full", isActive && "bg-ink text-white")}>
                  <item.icon className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
                </span>
                {item.label}
                {!!item.badge && <span className="absolute left-1/2 top-1.5 ml-3 h-2.5 w-2.5 rounded-full border-2 border-background bg-destructive" />}
              </>
            )}
          </NavLink>
        ))}
        {hasMore && (
          <button type="button" onClick={() => setOpen(true)} className={cn(tab, "text-muted-foreground")}>
            <span className="flex h-7 w-12 items-center justify-center"><Menu className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" /></span>
            More
          </button>
        )}
      </nav>
    </div>
  );
}
