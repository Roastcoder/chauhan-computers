import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { ArrowRight, Search, X } from "lucide-react";
import { useProducts } from "@/hooks/use-products";
import { categoryLabel, searchProducts } from "@/lib/catalog";
import { formatPrice, plural } from "@/lib/format";
import { Button } from "@/components/ui/button";

interface Props {
  open: boolean;
  onClose: () => void;
}

const SHORTCUTS = [
  { label: "Laptops", path: "/category/laptops" },
  { label: "Desktops", path: "/category/cpu-desktop" },
  { label: "Printers", path: "/category/printers" },
  { label: "Monitors", path: "/category/monitors" },
  { label: "Keyboards", path: "/category/keyboards" },
  { label: "Repairs", path: "/services" },
];

export function SearchOverlay({ open, onClose }: Props) {
  const [query, setQuery] = useState("");
  const navigate = useNavigate();
  const { data: products = [], isLoading } = useProducts();
  const results = useMemo(() => searchProducts(products, query), [products, query]);
  const term = query.trim();
  const allPath = `/category/all?q=${encodeURIComponent(term)}`;

  useEffect(() => {
    if (!open) setQuery("");
  }, [open]);

  return (
    <DialogPrimitive.Root open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-[60] bg-ink/60 data-[state=open]:animate-in data-[state=open]:fade-in-0" />
        <DialogPrimitive.Content
          aria-describedby={undefined}
          className="fixed inset-x-0 top-0 z-[60] flex max-h-[100dvh] flex-col bg-background focus:outline-none data-[state=open]:animate-in data-[state=open]:slide-in-from-top-4 sm:max-h-[85dvh]"
        >
          <DialogPrimitive.Title className="sr-only">Search products</DialogPrimitive.Title>
          <form
            role="search"
            className="wrap flex items-center gap-2 border-b py-3 lg:py-5"
            onSubmit={(e) => {
              e.preventDefault();
              if (!term) return;
              navigate(allPath);
              onClose();
            }}
          >
            <Search className="h-6 w-6 shrink-0" aria-hidden="true" />
            <input
              autoFocus
              type="search"
              enterKeyHint="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Try ThinkPad, printer or 16GB"
              aria-label="Search products"
              className="h-12 min-w-0 flex-1 bg-transparent font-display text-xl outline-none placeholder:text-muted-foreground lg:text-3xl [&::-webkit-search-cancel-button]:hidden"
            />
            <Button type="button" variant="ghost" size="icon" onClick={onClose} aria-label="Close search">
              <X aria-hidden="true" />
            </Button>
          </form>

          <div className="overflow-y-auto">
            <div className="wrap py-5">
              {!term ? (
                <ul className="flex flex-wrap gap-2">
                  {SHORTCUTS.map((s) => (
                    <li key={s.path}>
                      <Button asChild variant="outline"><Link to={s.path} onClick={onClose}>{s.label}</Link></Button>
                    </li>
                  ))}
                </ul>
              ) : (
                <>
                  <p role="status" className="mb-2 text-sm text-muted-foreground">
                    {isLoading ? "Loading products" : results.length ? plural(results.length, "result") : `Nothing matches "${term}". Try a brand or a shorter word.`}
                  </p>
                  <ul className="grid gap-x-8 md:grid-cols-2">
                    {results.slice(0, 8).map((p) => (
                      <li key={p.id} className="border-b last:border-0">
                        <Link to={`/product/${p.id}`} onClick={onClose} className="flex items-center gap-4 rounded-md py-3 hover:bg-canvas">
                          <img src={p.image} alt="" className="h-14 w-14 shrink-0 rounded-md bg-canvas object-contain p-1.5 mix-blend-multiply" />
                          <span className="min-w-0 flex-1">
                            <span className="block truncate font-medium">{p.name}</span>
                            <span className="text-sm text-muted-foreground">{categoryLabel(p.category)}</span>
                          </span>
                          <span className="font-semibold tabular-nums">{formatPrice(p.price)}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                  {results.length > 8 && (
                    <Button asChild className="mt-5">
                      <Link to={allPath} onClick={onClose}>See all {results.length} results <ArrowRight aria-hidden="true" /></Link>
                    </Button>
                  )}
                </>
              )}
            </div>
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
