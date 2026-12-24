import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { ChevronRight, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export interface Crumb {
  label: string;
  path?: string;
}

export function Breadcrumbs({ items, className }: { items: Crumb[]; className?: string }) {
  return (
    <nav aria-label="Breadcrumb" className={cn("min-w-0 text-sm text-muted-foreground", className)}>
      <ol className="flex min-w-0 items-center gap-1.5">
        <li className="shrink-0">
          <Link to="/" className="inline-flex min-h-9 items-center underline-offset-4 hover:text-foreground hover:underline">Home</Link>
        </li>
        {items.map((item, i) => (
          <li key={item.label} className={cn("flex items-center gap-1.5", i === items.length - 1 ? "min-w-0" : "shrink-0")}>
            <ChevronRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            {item.path ? (
              <Link to={item.path} className="inline-flex min-h-9 items-center underline-offset-4 hover:text-foreground hover:underline">{item.label}</Link>
            ) : (
              <span aria-current="page" className="truncate text-foreground">{item.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

const TONES = {
  ink: "bg-ink text-white on-ink",
  soft: "bg-brand-soft text-ink",
  white: "bg-background text-foreground",
  canvas: "bg-canvas text-foreground",
};

/** A full-width block of flat colour. Pages are built by stacking these. */
export function Chapter({ tone = "white", className, children, id }: { tone?: keyof typeof TONES; className?: string; children: ReactNode; id?: string }) {
  return (
    <section id={id} data-chapter className={cn(TONES[tone], "py-16 lg:py-24", className)}>
      <div className="wrap">{children}</div>
    </section>
  );
}

/** Opening chapter for inner pages. */
export function PageHero({ title, intro, tone = "ink", children }: { title: string; intro?: ReactNode; tone?: keyof typeof TONES; children?: ReactNode }) {
  return (
    <Chapter tone={tone} className="pb-10 pt-12 lg:pb-14 lg:pt-20">
      <h1 className="display text-[clamp(3rem,9vw,8rem)]">{title}</h1>
      {intro && <p className="mt-5 max-w-[56ch] text-lg leading-relaxed lg:text-xl">{intro}</p>}
      {children && <div className="mt-8">{children}</div>}
    </Chapter>
  );
}

export function SectionHeading({ title, intro, link, className }: { title: string; intro?: string; link?: { label: string; path: string }; className?: string }) {
  return (
    <div className={cn("mb-8 flex flex-wrap items-end justify-between gap-x-6 gap-y-3 lg:mb-10", className)}>
      <div>
        <h2 className="display text-[clamp(2.25rem,5vw,4.25rem)]">{title}</h2>
        {intro && <p className="mt-3 max-w-[60ch] text-base lg:text-lg">{intro}</p>}
      </div>
      {link && (
        <Link to={link.path} className="inline-flex min-h-11 items-center gap-1 font-semibold underline underline-offset-4 hover:no-underline">
          {link.label}
        </Link>
      )}
    </div>
  );
}

export function StoreEmpty({ icon: Icon, title, text, children }: { icon?: LucideIcon; title: string; text?: string; children?: ReactNode }) {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center py-16 text-center lg:py-24">
      {Icon && <Icon className="mb-5 h-10 w-10 text-primary" strokeWidth={1.5} aria-hidden="true" />}
      <h2 className="font-display text-2xl font-semibold">{title}</h2>
      {text && <p className="mt-2 text-muted-foreground">{text}</p>}
      {children && <div className="mt-6 flex flex-wrap justify-center gap-3">{children}</div>}
    </div>
  );
}
