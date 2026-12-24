import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { useBanners } from "@/hooks/use-banners";
import { Button } from "@/components/ui/button";
import { Chapter } from "@/components/store/layout";

function CtaLink({ to, children }: { to: string; children: React.ReactNode }) {
  return /^https?:\/\//.test(to) ? <a href={to} target="_blank" rel="noopener noreferrer">{children}</a> : <Link to={to || "/category/all"}>{children}</Link>;
}

/** Banners uploaded in Admin > Banners. Renders nothing until there is one. */
export function Offers() {
  const { data: hero = [] } = useBanners("home", "hero");
  const { data: promo = [] } = useBanners("home", "promo");
  const slides = [...hero, ...promo].filter((b) => b.image_url);
  const [current, setCurrent] = useState(0);
  const [playing, setPlaying] = useState(() => !matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [held, setHeld] = useState(false);
  const count = slides.length;

  useEffect(() => {
    if (!playing || held || count < 2) return;
    const id = setInterval(() => setCurrent((c) => (c + 1) % count), 6000);
    return () => clearInterval(id);
  }, [playing, held, count]);

  if (!count) return null;
  const slide = slides[current % count];
  const go = (d: number) => setCurrent((c) => (c + d + count) % count);

  return (
    <Chapter id="offers">
      <div role="group" aria-roledescription="carousel" aria-label="Offers"
        onMouseEnter={() => setHeld(true)} onMouseLeave={() => setHeld(false)} onFocus={() => setHeld(true)} onBlur={() => setHeld(false)}>
        <div className="aspect-[16/9] overflow-hidden rounded-lg bg-canvas lg:aspect-[8/3]">
          <img key={slide.id} src={slide.image_url} alt={slide.title ? "" : "Current offer"} className="h-full w-full object-cover animate-in fade-in-0 duration-300" />
        </div>
        <div className="mt-6 flex flex-wrap items-end justify-between gap-5">
          <div className="min-w-0 max-w-3xl" aria-live={playing ? "off" : "polite"}>
            {slide.title && <h2 className="display text-3xl lg:text-5xl">{slide.title}</h2>}
            {slide.subtitle && <p className="mt-2 text-lg">{slide.subtitle}</p>}
          </div>
          <div className="flex items-center gap-2">
            {slide.cta_link && (
              <Button asChild size="lg"><CtaLink to={slide.cta_link}>{slide.cta_text || "See the offer"} <ArrowRight aria-hidden="true" /></CtaLink></Button>
            )}
            {count > 1 && (
              <>
                <Button variant="outline" size="icon" onClick={() => go(-1)} aria-label="Previous offer"><ChevronLeft aria-hidden="true" /></Button>
                <Button variant="outline" size="icon" onClick={() => setPlaying(!playing)} aria-label={playing ? "Pause offers" : "Play offers"}>
                  {playing ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
                </Button>
                <Button variant="outline" size="icon" onClick={() => go(1)} aria-label="Next offer"><ChevronRight aria-hidden="true" /></Button>
              </>
            )}
          </div>
        </div>
      </div>
    </Chapter>
  );
}
