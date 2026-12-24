import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import dell from "@/assets/dell-laptop.png";
import hp from "@/assets/hp-laptop.png";
import lenovo from "@/assets/lenovo-laptop.png";
import macbook from "@/assets/macbook.png";
import desktop from "@/assets/cpu-desktop.png";
import printer from "@/assets/printer.png";
import accessories from "@/assets/accessories.png";
import { Button } from "@/components/ui/button";
import { Chapter } from "@/components/store/layout";

const RANGES = [
  { name: "Dell", image: dell, path: "/category/dell-laptop", text: "Inspiron, Latitude and other Dell laptops for study, home and office." },
  { name: "HP", image: hp, path: "/category/hp-laptop", text: "HP laptops for everyday work, travel and gaming." },
  { name: "Lenovo", image: lenovo, path: "/category/lenovo-laptop", text: "IdeaPad for home, ThinkPad for work." },
  { name: "MacBook", image: macbook, path: "/category/macbook", text: "MacBook Air and MacBook Pro." },
  { name: "Desktops", image: desktop, path: "/category/cpu-desktop", text: "Ready desktops, and custom builds if you tell us what you run." },
  { name: "Printers", image: printer, path: "/category/printers", text: "Ink tank and laser printers for home and office." },
  { name: "Accessories", image: accessories, path: "/category/accessories", text: "Monitors, keyboards, mice, cables, storage and the rest." },
];

export function RangeSwitcher() {
  const [active, setActive] = useState(0);
  const shown = RANGES[active];
  return (
    <Chapter id="range" className="overflow-hidden">
      <h2 className="display text-[clamp(2.75rem,8vw,7.5rem)]" data-reveal>What we keep</h2>

      {/* Phones get plain links; the switcher needs room to show its picture. */}
      <ul className="mt-8 grid grid-cols-2 gap-3 lg:hidden">
        {RANGES.map((r, i) => (
          <li key={r.name} className={i === RANGES.length - 1 ? "col-span-2" : ""}>
            <Link to={r.path} className="flex h-full flex-col justify-between rounded-lg bg-canvas p-4">
              <span className="font-display text-xl font-semibold">{r.name}</span>
              <img src={r.image} alt="" loading="lazy" className="mt-3 h-28 w-full object-contain" />
            </Link>
          </li>
        ))}
      </ul>

      <div className="mt-14 hidden grid-cols-12 gap-6 lg:grid">
        <div className="col-span-4 flex flex-col items-start gap-1" data-reveal>
          {RANGES.map((r, i) => (
            <button key={r.name} type="button" aria-pressed={i === active} onClick={() => setActive(i)} onMouseEnter={() => setActive(i)}
              className={`min-h-11 text-left font-display text-5xl font-semibold leading-tight tracking-tight transition-colors hover:text-foreground ${i === active ? "text-foreground" : "text-muted-foreground/60"}`}>
              {r.name}
            </button>
          ))}
        </div>
        <div className="relative col-span-8 flex min-h-[30rem] flex-col justify-between rounded-lg bg-canvas p-8" data-reveal>
          <div className="flex items-start justify-between gap-6">
            <p className="max-w-[36ch] text-xl" aria-live="polite">{shown.text}</p>
            <Button asChild size="lg"><Link to={shown.path}>Shop {shown.name} <ArrowRight aria-hidden="true" /></Link></Button>
          </div>
          <img key={shown.name} src={shown.image} alt={shown.name} className="mx-auto h-[24rem] w-full object-contain animate-in fade-in-0 slide-in-from-bottom-3 duration-300" />
        </div>
      </div>
    </Chapter>
  );
}
