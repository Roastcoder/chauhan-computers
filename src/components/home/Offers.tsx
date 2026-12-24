import { forwardRef, useCallback, useEffect, useRef, useState, type ComponentPropsWithoutRef } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { useBanners } from "@/hooks/use-banners";
import { Button } from "@/components/ui/button";
import { Chapter } from "@/components/store/layout";
import { cn } from "@/lib/utils";

/** Passes on the styling that Button asChild hands down. */
const CtaLink = forwardRef<HTMLAnchorElement, ComponentPropsWithoutRef<"a"> & { to: string }>(({ to, ...props }, ref) =>
  /^https?:\/\//.test(to) ? <a ref={ref} href={to} target="_blank" rel="noopener noreferrer" {...props} /> : <Link ref={ref} to={to} {...props} />);
CtaLink.displayName = "CtaLink";

/** The shop's own name is already in the header, so a caption that only repeats it is left out. */
const caption = (text?: string) => (/^\s*(cc|chauha+n\s+computers?)?\s*$/i.test(text || "") ? "" : text!.trim());

/**
 * Banners uploaded in Admin > Banners, as a row you can swipe. Every slide is
 * always laid out, so the section keeps one height. Renders nothing until there is one.
 */
export function Offers() {
  const hero = useBanners("home", "hero");
  const promo = useBanners("home", "promo");
  const slides = [...(hero.data || []), ...(promo.data || [])].filter((b) => b.image_url);
  const count = slides.length;
  const track = useRef<HTMLUListElement>(null);
  const [current, setCurrent] = useState(0);
  const [playing, setPlaying] = useState(() => !matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [held, setHeld] = useState(false);

  const show = useCallback((index: number) => {
    const el = track.current;
    if (!el) return;
    const slide = el.children[(index + count) % count] as HTMLElement;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({ left: slide.offsetLeft - el.offsetLeft, behavior: still ? "auto" : "smooth" });
  }, [count]);

  useEffect(() => {
    if (!playing || held || count < 2) return;
    const id = setTimeout(() => show(current + 1), 6000);
    return () => clearTimeout(id);
  }, [playing, held, count, current, show]);

  if (hero.isPending || promo.isPending || !count) return null;

  const onScroll = () => {
    const el = track.current!;
    setCurrent(Math.min(count - 1, Math.round(el.scrollLeft / (el.scrollWidth / count))));
  };

  return (
    <Chapter id="offers">
      <div role="group" aria-roledescription="carousel" aria-label="Offers"
        onMouseEnter={() => setHeld(true)} onMouseLeave={() => setHeld(false)}
        onTouchStart={() => setHeld(true)} onTouchEnd={() => setHeld(false)} onTouchCancel={() => setHeld(false)}
        onFocus={() => setHeld(true)} onBlur={() => setHeld(false)}>
        <ul ref={track} onScroll={onScroll} className="no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto overscroll-x-contain">
          {slides.map((slide, i) => {
            const title = caption(slide.title);
            const subtitle = caption(slide.subtitle);
            return (
              <li key={slide.id} aria-label={`${i + 1} of ${count}`} className="flex w-full shrink-0 snap-center flex-col">
                <div className="aspect-[16/9] overflow-hidden rounded-lg bg-canvas lg:aspect-[8/3]">
                  <img src={slide.image_url} alt={title ? "" : slide.title || "Current offer"} loading={i ? "lazy" : "eager"} decoding="async" className="h-full w-full object-cover" />
                </div>
                {(title || subtitle || slide.cta_link) && (
                  <div className="mt-5 flex flex-1 flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0 max-w-3xl">
                      {title && <h2 className="display text-2xl lg:text-4xl">{title}</h2>}
                      {subtitle && <p className={cn("text-base lg:text-lg", title && "mt-1")}>{subtitle}</p>}
                    </div>
                    {slide.cta_link && <Button asChild className="shrink-0"><CtaLink to={slide.cta_link}>{slide.cta_text || "See the offer"} <ArrowRight aria-hidden="true" /></CtaLink></Button>}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
        {count > 1 && (
          <div className="mt-3 flex items-center justify-between">
            <div className="-ml-2 flex">
              {slides.map((slide, i) => (
                <button key={slide.id} type="button" onClick={() => show(i)} aria-label={`Show offer ${i + 1}`} aria-current={i === current || undefined} className="group flex h-11 min-w-6 items-center px-1">
                  <span className={cn("h-1.5 rounded-full transition-[width,background-color] duration-300", i === current ? "w-8 bg-ink" : "w-4 bg-input group-hover:bg-muted-foreground")} />
                </button>
              ))}
            </div>
            <div className="-mr-2 flex items-center">
              <Button variant="ghost" size="icon" onClick={() => setPlaying(!playing)} aria-label={playing ? "Pause offers" : "Play offers"}>
                {playing ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
              </Button>
              <Button variant="ghost" size="icon" onClick={() => show(current - 1)} aria-label="Previous offer"><ChevronLeft aria-hidden="true" /></Button>
              <Button variant="ghost" size="icon" onClick={() => show(current + 1)} aria-label="Next offer"><ChevronRight aria-hidden="true" /></Button>
            </div>
          </div>
        )}
      </div>
    </Chapter>
  );
}
