import { useMemo } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { PackageSearch, SlidersHorizontal, X } from "lucide-react";
import { useProducts } from "@/hooks/use-products";
import { useStoreInfo } from "@/hooks/use-store-info";
import { BUDGETS, budgetParam, resolveCategory, searchProducts } from "@/lib/catalog";
import { formatPrice, plural, whatsappHref } from "@/lib/format";
import type { Product } from "@/lib/data";
import { ProductCard, ProductGridSkeleton } from "@/components/ProductCard";
import { SEO } from "@/components/SEO";
import { Breadcrumbs, StoreEmpty } from "@/components/store/layout";
import { Button } from "@/components/ui/button";
import { Sheet, SheetClose, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

const SORTS = [
  { value: "", label: "Featured" },
  { value: "low", label: "Price, low to high" },
  { value: "high", label: "Price, high to low" },
  { value: "new", label: "Newest first" },
];

const GRID = "grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 md:grid-cols-3 lg:gap-y-10";

function parseBudget(value: string | null) {
  const m = value?.match(/^(\d+)-(\d*)$/);
  return m ? { min: Number(m[1]), max: Number(m[2]) || 0 } : null;
}

function budgetLabel(value: string) {
  const known = BUDGETS.find((b) => budgetParam(b.min, b.max) === value);
  if (known) return known.label;
  const b = parseBudget(value);
  if (!b) return value;
  return b.min ? `${formatPrice(b.min)} to ${b.max ? formatPrice(b.max) : "any"}` : `Up to ${formatPrice(b.max)}`;
}

const uniq = (values: (string | undefined)[]) =>
  [...new Set(values.filter((v): v is string => !!v))].sort((a, b) => a.localeCompare(b, "en", { numeric: true }));

/** 1TB sorts after 512GB. */
const capacity = (v: string) => parseFloat(v) * (/tb/i.test(v) ? 1024 : 1);

const FACETS = [
  { key: "brand", label: "Brand", of: (p: Product) => p.brand },
  { key: "ram", label: "Memory", of: (p: Product) => p.ram },
  { key: "storage", label: "Storage", of: (p: Product) => p.storage },
] as const;

export default function Category() {
  const { slug } = useParams<{ slug: string }>();
  const [params, setParams] = useSearchParams();
  const { data: products = [], isLoading, isError, refetch } = useProducts();
  const store = useStoreInfo();
  const category = useMemo(() => resolveCategory(slug), [slug]);

  const q = params.get("q") || "";
  const sort = params.get("sort") || "";
  const price = params.get("price") || "";
  const active = [
    ...(price ? [{ key: "price", label: budgetLabel(price) }] : []),
    ...FACETS.filter((f) => params.get(f.key)).map((f) => ({ key: f.key as string, label: params.get(f.key)! })),
  ];

  const pool = useMemo(() => {
    const inCategory = category.includes ? products.filter((p) => category.includes!.includes(p.category)) : products;
    return q ? searchProducts(inCategory, q) : inCategory;
  }, [products, category, q]);

  const shown = useMemo(() => {
    const budget = parseBudget(price);
    const list = pool.filter(
      (p) =>
        (!budget || (p.price >= budget.min && (!budget.max || p.price <= budget.max))) &&
        FACETS.every((f) => !params.get(f.key) || f.of(p) === params.get(f.key)),
    );
    if (sort === "low") list.sort((a, b) => a.price - b.price);
    if (sort === "high") list.sort((a, b) => b.price - a.price);
    if (sort === "new") list.sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""));
    return list;
  }, [pool, price, sort, params]);

  const set = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  };
  const clear = () => {
    const next = new URLSearchParams();
    if (q) next.set("q", q);
    if (sort) next.set("sort", sort);
    setParams(next, { replace: true });
  };

  const title = q ? `Results for "${q}"` : category.title;
  const option = (on: boolean) => `min-h-11 rounded-full px-4 text-left text-[15px] font-medium transition-colors md:min-h-10 ${on ? "bg-ink text-white" : "bg-canvas hover:bg-brand-soft"}`;

  const filters = (
    <div className="space-y-7">
      <fieldset>
        <legend className="mb-3 font-display text-lg font-semibold">Budget</legend>
        <div className="flex flex-wrap gap-2">
          {BUDGETS.map((b) => {
            const value = budgetParam(b.min, b.max);
            return <button key={value} type="button" aria-pressed={price === value} className={option(price === value)} onClick={() => set("price", price === value ? "" : value)}>{b.label}</button>;
          })}
        </div>
      </fieldset>
      {FACETS.map((f) => {
        const values = uniq(pool.map(f.of));
        if (f.key !== "brand") values.sort((a, b) => capacity(a) - capacity(b));
        const chosen = params.get(f.key) || "";
        if (values.length < 2 && !chosen) return null;
        return (
          <fieldset key={f.key}>
            <legend className="mb-3 font-display text-lg font-semibold">{f.label}</legend>
            <div className="flex flex-wrap gap-2">
              {values.map((v) => <button key={v} type="button" aria-pressed={chosen === v} className={option(chosen === v)} onClick={() => set(f.key, chosen === v ? "" : v)}>{v}</button>)}
            </div>
          </fieldset>
        );
      })}
    </div>
  );

  return (
    <div data-chapter className="bg-background">
      <SEO title={title} description={category.description || `${category.title} at Chauhan Computers, Jaipur.`} />
      <div className="wrap pb-20 pt-3 lg:pb-28">
        <Breadcrumbs items={[...(category.parent ? [category.parent] : []), { label: category.title }]} />
        <h1 className="display mt-4 break-words text-[clamp(3rem,8vw,7rem)]">{title}</h1>
        {!q && category.description && <p className="mt-4 max-w-[56ch] text-lg lg:text-xl">{category.description}</p>}

        <nav aria-label="Related categories" className="no-scrollbar -mx-4 mt-6 flex gap-2 overflow-x-auto px-4 sm:-mx-6 sm:px-6 lg:mx-0 lg:flex-wrap lg:px-0">
          {category.siblings.map((s) => {
            const on = s.path === `/category/${category.slug}`;
            return (
              <Link key={s.path} to={s.path} aria-current={on ? "page" : undefined}
                className={`inline-flex min-h-11 shrink-0 items-center rounded-full px-5 font-medium ${on ? "bg-ink text-white" : "bg-canvas hover:bg-brand-soft"}`}>{s.label}</Link>
            );
          })}
        </nav>

        <div className="mt-8 grid gap-x-10 lg:mt-12 lg:grid-cols-[17rem_1fr]">
          <aside className="hidden lg:block" aria-label="Filters">
            <div className="sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto pb-6 pr-1">{filters}</div>
          </aside>

          <div>
            <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-4">
              <p role="status" className="text-muted-foreground">{isLoading ? "Loading" : plural(shown.length, "product")}</p>
              <div className="flex items-center gap-2">
                <Sheet>
                  <SheetTrigger asChild>
                    <Button variant="outline" className="lg:hidden"><SlidersHorizontal aria-hidden="true" /> Filters{active.length > 0 && ` (${active.length})`}</Button>
                  </SheetTrigger>
                  <SheetContent side="bottom" aria-describedby={undefined} className="flex max-h-[88dvh] flex-col rounded-t-lg p-0">
                    <SheetHeader className="border-b p-5"><SheetTitle className="text-2xl">Filters</SheetTitle></SheetHeader>
                    <div className="flex-1 overflow-y-auto p-5">{filters}</div>
                    <div className="safe-area-bottom flex gap-3 border-t p-4">
                      {active.length > 0 && <Button variant="outline" size="lg" className="flex-1" onClick={clear}>Clear</Button>}
                      <SheetClose asChild><Button size="lg" className="flex-1">Show {plural(shown.length, "product")}</Button></SheetClose>
                    </div>
                  </SheetContent>
                </Sheet>
                <label htmlFor="sort" className="sr-only">Sort by</label>
                <select id="sort" value={sort} onChange={(e) => set("sort", e.target.value)} className="h-11 rounded-full border border-input bg-background px-4 text-sm font-medium md:h-10">
                  {SORTS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                </select>
              </div>
            </div>

            {active.length > 0 && (
              <ul className="flex flex-wrap items-center gap-2 pt-4" aria-label="Active filters">
                {active.map((a) => (
                  <li key={a.key}>
                    <button type="button" onClick={() => set(a.key, "")} aria-label={`Remove filter ${a.label}`} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-brand-soft px-4 text-sm font-medium md:min-h-9">
                      {a.label} <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </li>
                ))}
                <li><Button variant="link" onClick={clear}>Clear all</Button></li>
              </ul>
            )}

            <div className="pt-6">
              {isLoading ? (
                <ProductGridSkeleton count={6} className={GRID} />
              ) : isError ? (
                <StoreEmpty icon={PackageSearch} title="Products did not load" text="Check your connection and try again."><Button onClick={() => refetch()}>Try again</Button></StoreEmpty>
              ) : shown.length ? (
                <div className={GRID}>{shown.map((p) => <ProductCard key={p.id} product={p} />)}</div>
              ) : active.length ? (
                <StoreEmpty icon={PackageSearch} title="Nothing matches these filters" text="Remove one, or start again."><Button onClick={clear}>Clear filters</Button></StoreEmpty>
              ) : (
                <StoreEmpty icon={PackageSearch} title={q ? "No results" : "Nothing listed here yet"} text="We may still have it in the shop. Ask us, or look through everything we list.">
                  <Button asChild><a href={whatsappHref(store.whatsapp, `Hi, do you have ${q || category.title.toLowerCase()} in stock?`)} target="_blank" rel="noopener noreferrer">Ask on WhatsApp</a></Button>
                  <Button asChild variant="outline"><Link to="/category/all">All products</Link></Button>
                </StoreEmpty>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
