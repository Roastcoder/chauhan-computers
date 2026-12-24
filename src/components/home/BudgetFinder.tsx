import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { useProducts } from "@/hooks/use-products";
import { budgetParam, resolveCategory } from "@/lib/catalog";
import { formatPrice, plural } from "@/lib/format";
import { Chapter } from "@/components/store/layout";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";

const TYPES = [
  { label: "Laptop", slug: "laptops" },
  { label: "Desktop", slug: "cpu-desktop" },
  { label: "Printer", slug: "printers" },
  { label: "Accessory", slug: "accessories" },
];

/** Pick a type and a budget and see what the shop has for it. */
export function BudgetFinder() {
  const { data: products = [], isLoading } = useProducts();
  const [type, setType] = useState(TYPES[0]);
  const [picked, setPicked] = useState<Record<string, number>>({});

  const pool = useMemo(() => {
    const { includes } = resolveCategory(type.slug);
    return products.filter((p) => includes?.includes(p.category)).sort((a, b) => b.price - a.price);
  }, [products, type]);

  const step = type.slug === "laptops" || type.slug === "cpu-desktop" ? 5000 : 500;
  const top = pool[0]?.price || 100000;
  const low = pool[pool.length - 1]?.price || 0;
  const max = Math.ceil(top / step) * step;
  const min = Math.min(Math.ceil(low / step) * step, max);
  const budget = Math.min(max, Math.max(min, picked[type.slug] ?? Math.round((min + (max - min) * 0.45) / step) * step));
  const fits = pool.filter((p) => p.price <= budget);

  return (
    <Chapter tone="canvas" id="budget">
      <h2 className="display text-[clamp(2.75rem,8vw,7.5rem)]" data-reveal>Set a budget. See what fits.</h2>
      <p className="mt-5 max-w-[52ch] text-lg leading-relaxed lg:text-xl" data-reveal>
        Prices are the ones we have listed today. Move the slider and the list changes with it.
      </p>

      <div className="mt-10 grid gap-6 lg:mt-14 lg:grid-cols-12">
        <div className="card self-start p-6 lg:col-span-5 lg:p-8" data-reveal>
          <fieldset>
            <legend className="text-base font-medium">I need a</legend>
            <div className="mt-3 flex flex-wrap gap-2">
              {TYPES.map((t) => (
                <button key={t.slug} type="button" aria-pressed={t.slug === type.slug} onClick={() => setType(t)}
                  className={`min-h-11 rounded-full px-5 text-base font-medium transition-colors ${t.slug === type.slug ? "bg-ink text-white" : "bg-canvas hover:bg-brand-soft"}`}>
                  {t.label}
                </button>
              ))}
            </div>
          </fieldset>
          <label htmlFor="budget-range" className="mt-8 block text-base font-medium">and I can spend up to</label>
          <output htmlFor="budget-range" className="mt-1 block text-5xl font-semibold tabular-nums tracking-tight lg:text-6xl">{formatPrice(budget)}</output>
          <input id="budget-range" type="range" min={min} max={max} step={step} value={budget}
            onChange={(e) => setPicked({ ...picked, [type.slug]: Number(e.target.value) })}
            aria-valuetext={formatPrice(budget)}
            className="mt-4 h-11 w-full cursor-pointer accent-ink" />
          <div className="flex justify-between text-sm tabular-nums text-muted-foreground"><span>{formatPrice(min)}</span><span>{formatPrice(max)}</span></div>
          <Button asChild size="lg" className="mt-8 w-full sm:w-auto">
            <Link to={`/category/${type.slug}?price=${budgetParam(0, budget)}`}>
              {isLoading ? "Browse all" : `See ${plural(fits.length, type.label.toLowerCase(), type.slug === "accessories" ? "accessories" : undefined)}`}
              <ArrowRight aria-hidden="true" />
            </Link>
          </Button>
        </div>

        <ul className="divide-y self-start lg:col-span-7 lg:pl-6" data-reveal aria-live="polite" aria-busy={isLoading}>
          {isLoading
            ? [0, 1, 2, 3].map((i) => <li key={i} className="py-4"><Skeleton className="h-20 w-full" /></li>)
            : fits.slice(0, 4).map((p) => (
                <li key={p.id}>
                  <Link to={`/product/${p.id}`} className="group flex items-center gap-4 py-4 sm:gap-6">
                    <img src={p.image} alt="" className="h-20 w-24 shrink-0 object-contain mix-blend-multiply sm:h-24 sm:w-32" />
                    <span className="min-w-0 flex-1">
                      <span className="block font-display text-lg font-semibold leading-tight underline-offset-4 group-hover:underline sm:text-2xl">{p.name}</span>
                      <span className="mt-1 line-clamp-1 text-muted-foreground">{p.specs.slice(0, 3).join(", ")}</span>
                      <span className="mt-1 block font-semibold tabular-nums sm:hidden">{formatPrice(p.price)}</span>
                    </span>
                    <span className="hidden text-xl font-semibold tabular-nums sm:block">{formatPrice(p.price)}</span>
                  </Link>
                </li>
              ))}
          {!isLoading && !fits.length && (
            <li className="py-10 text-lg">
              Nothing listed for this yet. <Link to="/contact" className="font-semibold underline underline-offset-4">Ask us</Link>, we may have it in the shop.
            </li>
          )}
        </ul>
      </div>
    </Chapter>
  );
}
