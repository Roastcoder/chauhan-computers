import { Link, useNavigate } from "react-router-dom";
import { ImageOff, Plus, Star } from "lucide-react";
import { toast } from "sonner";
import { useCart } from "@/lib/cart";
import { discountPercent } from "@/lib/catalog";
import { formatPrice } from "@/lib/format";
import type { Product } from "@/lib/data";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

interface Props {
  product: Product;
  index?: number;
}

export function Rating({ product, className = "" }: { product: Product; className?: string }) {
  if (!product.reviews) return null;
  return (
    <span className={`inline-flex items-center gap-1 text-sm tabular-nums text-muted-foreground ${className}`}>
      <Star className="h-4 w-4 fill-amber-400 text-amber-500" aria-hidden="true" />
      <span className="sr-only">Rated</span>
      <span className="font-medium text-foreground">{product.rating}</span>
      <span>({product.reviews.toLocaleString("en-IN")})</span>
    </span>
  );
}

export function useAddToCart() {
  const { addItem } = useCart();
  const navigate = useNavigate();
  return (product: Product, quantity = 1) => {
    addItem(product, quantity);
    toast.success("Added to cart", {
      description: product.name,
      action: { label: "View cart", onClick: () => navigate("/cart") },
    });
  };
}

export function ProductCard({ product }: Props) {
  const add = useAddToCart();
  const off = discountPercent(product);
  const specs = product.specs.slice(0, 3).join(", ");

  return (
    <article className="group relative flex h-full flex-col">
      <div className="relative aspect-[4/3.4] overflow-hidden rounded-lg bg-canvas">
        {product.image ? (
          <img
            src={product.image}
            alt=""
            loading="lazy"
            className="h-full w-full object-contain p-5 mix-blend-multiply transition-transform duration-300 group-hover:scale-[1.04]"
          />
        ) : (
          <span className="flex h-full items-center justify-center text-muted-foreground">
            <ImageOff className="h-8 w-8" strokeWidth={1.5} aria-hidden="true" />
          </span>
        )}
        {off > 0 && (
          <span className="absolute left-3 top-3 rounded-full bg-ink px-2.5 py-1 text-xs font-semibold text-white">{off}% off</span>
        )}
      </div>

      <div className="flex flex-1 flex-col pt-3">
        <h3 className="font-sans text-[15px] font-semibold leading-snug tracking-normal">
          <Link to={`/product/${product.id}`} className="line-clamp-2 underline-offset-4 after:absolute after:inset-0 after:rounded-lg group-hover:underline">
            {product.name}
          </Link>
        </h3>
        {specs && <p className="mt-1 line-clamp-1 text-sm text-muted-foreground">{specs}</p>}
        <Rating product={product} className="mt-1.5" />
        <div className="mt-auto flex items-end justify-between gap-2 pt-3">
          <p className="tabular-nums">
            <span className="block text-lg font-semibold leading-tight">{formatPrice(product.price)}</span>
            {off > 0 && (
              <s className="text-sm text-muted-foreground">
                <span className="sr-only">Was </span>
                {formatPrice(product.originalPrice)}
              </s>
            )}
          </p>
          <Button size="icon" className="relative z-10 shrink-0" onClick={() => add(product)} aria-label={`Add ${product.name} to cart`}>
            <Plus aria-hidden="true" />
          </Button>
        </div>
      </div>
    </article>
  );
}

export const productGrid = "grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 lg:grid-cols-4 lg:gap-y-10";

export function ProductGridSkeleton({ count = 4, className = productGrid }: { count?: number; className?: string }) {
  return (
    <div className={className} aria-busy="true" aria-label="Loading products">
      {Array.from({ length: count }, (_, i) => (
        <div key={i}>
          <Skeleton className="aspect-[4/3.4] w-full rounded-lg" />
          <Skeleton className="mt-3 h-4 w-3/4" />
          <Skeleton className="mt-2 h-4 w-1/2" />
          <Skeleton className="mt-4 h-6 w-1/3" />
        </div>
      ))}
    </div>
  );
}
