import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { useBanners } from "@/hooks/use-banners";
import { Button } from "@/components/ui/button";
import { Chapter } from "@/components/store/layout";
import { cn } from "@/lib/utils";

function SlideLink({ to, ...props }: { to: string; className?: string; children: ReactNode }) {
  return /^https?:\/\//.test(to) ? <a href={to} target="_blank" rel="noopener noreferrer" {...props} /> : <Link to={to} {...props} />;
}

/** The shop's own name is already in the header, so a caption that only repeats it is left out. */
const caption = (text?: string) => (/^\s*(cc|chauha+n\s+computers?)?\s*$/i.test(text || "") ? "" : text!.trim());

/**
 * Banners uploaded in Admin > Banners, as a row you can swipe. Every slide is
 * the same size, with any words on the picture, so the section keeps one height. Renders nothing until there is one.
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
            const picture = (
              <>
                <img src={slide.image_url} alt={title ? "" : slide.title || "Current offer"} loading={i ? "lazy" : "eager"} decoding="async" className="h-full w-full object-cover" />
                {(title || subtitle) && (
                  <span className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-ink/90 via-ink/50 to-transparent p-5 text-white lg:p-10">
                    {title && <span className="display line-clamp-2 max-w-[22ch] text-2xl lg:text-5xl">{title}</span>}
                    {subtitle && <span className="mt-1 line-clamp-1 lg:mt-2 lg:text-xl">{subtitle}</span>}
                    {slide.cta_link && (
                      <span className="mt-2 inline-flex items-center gap-1.5 font-semibold lg:mt-5 lg:h-12 lg:self-start lg:rounded-full lg:bg-white lg:px-6 lg:text-ink">
                        {slide.cta_text || "See the offer"} <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </span>
                    )}
                  </span>
                )}
              </>
            );
            const frame = "relative block aspect-[16/9] overflow-hidden rounded-lg bg-ink lg:aspect-[8/3]";
            return (
              <li key={slide.id} aria-label={`${i + 1} of ${count}`} className="w-full shrink-0 snap-center">
                {slide.cta_link ? <SlideLink to={slide.cta_link} className={`${frame} focus-visible:-outline-offset-4`}>{picture}</SlideLink> : <div className={frame}>{picture}</div>}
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
