import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ImageOff, PackageSearch, Share2 } from "lucide-react";
import { toast } from "sonner";
import { useCart } from "@/lib/cart";
import { useProducts } from "@/hooks/use-products";
import { useStoreInfo } from "@/hooks/use-store-info";
import { discountPercent, resolveCategory } from "@/lib/catalog";
import { formatPrice, whatsappHref } from "@/lib/format";
import { WhatsAppIcon } from "@/components/icons";
import { ProductCard, Rating, productGrid, useAddToCart } from "@/components/ProductCard";
import { Quantity } from "@/components/Quantity";
import { SEO } from "@/components/SEO";
import { Breadcrumbs, Chapter, SectionHeading, StoreEmpty } from "@/components/store/layout";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

export default function ProductDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { addItem, items } = useCart();
  const add = useAddToCart();
  const store = useStoreInfo();
  const { data: products = [], isLoading, isError, refetch } = useProducts();
  const [index, setIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);

  const product = products.find((p) => p.id === id);
  const images = useMemo(() => [...new Set([...(product?.images || []), ...(product?.images?.length ? [] : [product?.image || ""])])].filter(Boolean), [product]);

  useEffect(() => {
    setIndex(0);
    setQuantity(1);
  }, [id]);

  if (isLoading) {
    return (
      <div className="wrap grid gap-10 py-10 lg:grid-cols-2" aria-busy="true" aria-label="Loading product">
        <Skeleton className="aspect-square w-full rounded-lg" />
        <div className="space-y-5 pt-6"><Skeleton className="h-14 w-5/6" /><Skeleton className="h-8 w-1/3" /><Skeleton className="h-32 w-full" /></div>
      </div>
    );
  }
  if (!product) {
    return (
      <StoreEmpty icon={PackageSearch} title={isError ? "This product did not load" : "We couldn't find that product"} text={isError ? "Check your connection and try again." : "It may have been sold or taken off the site."}>
        {isError && <Button onClick={() => refetch()}>Try again</Button>}
        <Button asChild variant={isError ? "outline" : "default"}><Link to="/category/all">All products</Link></Button>
      </StoreEmpty>
    );
  }

  const category = resolveCategory(product.category);
  const off = discountPercent(product);
  const url = `${window.location.origin}/product/${product.id}`;
  const others = products.filter((p) => p.id !== product.id);
  const group = category.parent ? resolveCategory(category.parent.path.split("/").pop()) : category;
  const same = others.filter((p) => p.category === product.category);
  const related = [...same, ...others.filter((p) => !same.includes(p) && group.includes?.includes(p.category))].slice(0, 4);
  const more = related.length ? related : others.slice(0, 4);
  const lowStock = product.stock != null && product.stock > 0 && product.stock <= 5;

  const buyNow = () => {
    if (!items.some((i) => i.product.id === product.id)) addItem(product, quantity);
    navigate("/checkout");
  };
  const share = async () => {
    try {
      if (navigator.share) await navigator.share({ title: product.name, url });
      else {
        await navigator.clipboard.writeText(url);
        toast.success("Link copied");
      }
    } catch (e) {
      if ((e as Error).name !== "AbortError") toast.error("Could not copy the link");
    }
  };

  const facts = [
    ["Brand", product.brand],
    ["Type", category.title],
    ["Memory", product.ram],
    ["Storage", product.storage],
  ].filter((f): f is [string, string] => !!f[1]);

  return (
    <>
      <SEO title={product.name} description={`${product.name}, ${formatPrice(product.price)}. ${product.description}`.slice(0, 158)} />
      <div data-chapter className="bg-background">
        <div className="wrap pb-14 pt-3 lg:pb-20">
          <Breadcrumbs items={[...(category.parent ? [category.parent] : []), { label: category.title, path: `/category/${category.slug}` }, { label: product.name }]} />

          <div className="mt-4 grid gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-7 lg:self-start xl:sticky xl:top-24">
              <div className="flex aspect-square items-center justify-center overflow-hidden rounded-lg bg-canvas sm:aspect-[5/4]">
                {images[index] ? (
                  <img src={images[index]} alt={`${product.name}${images.length > 1 ? `, picture ${index + 1} of ${images.length}` : ""}`} className="h-full w-full object-contain p-6 mix-blend-multiply lg:p-12" />
                ) : (
                  <ImageOff className="h-12 w-12 text-muted-foreground" strokeWidth={1.25} aria-label="No picture yet" />
                )}
              </div>
              {images.length > 1 && (
                <ul className="no-scrollbar mt-3 flex gap-3 overflow-x-auto p-1">
                  {images.map((src, i) => (
                    <li key={src} className="shrink-0">
                      <button type="button" onClick={() => setIndex(i)} aria-label={`Show picture ${i + 1}`} aria-pressed={i === index}
                        className={`block h-20 w-20 rounded-md bg-canvas p-2 ring-offset-2 ${i === index ? "ring-2 ring-ink" : ""}`}>
                        <img src={src} alt="" className="h-full w-full object-contain mix-blend-multiply" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="lg:col-span-5">
              <h1 className="display text-4xl lg:text-6xl">{product.name}</h1>
              <Rating product={product} className="mt-4 text-base" />
              <p className="mt-6 flex flex-wrap items-baseline gap-x-3 gap-y-1 tabular-nums">
                <span className="text-4xl font-semibold tracking-tight">{formatPrice(product.price)}</span>
                {off > 0 && (
                  <>
                    <s className="text-xl text-muted-foreground"><span className="sr-only">Was </span>{formatPrice(product.originalPrice)}</s>
                    <span className="font-semibold text-success">You save {formatPrice(product.originalPrice! - product.price)}</span>
                  </>
                )}
              </p>
              {lowStock && <p className="mt-2 font-medium text-warning">Only {product.stock} left</p>}

              {product.specs.length > 0 && (
                <ul className="mt-6 flex flex-wrap gap-2" aria-label="Key specifications">
                  {product.specs.map((s) => <li key={s} className="rounded-full bg-canvas px-4 py-2 text-[15px] font-medium">{s}</li>)}
                </ul>
              )}

              <div className="mt-8 flex items-center gap-4"><span className="font-medium" id="qty">Quantity</span><Quantity value={quantity} onChange={setQuantity} label="Quantity" /></div>
              <div className="mt-4 hidden gap-3 sm:flex">
                <Button size="lg" className="flex-1" onClick={() => add(product, quantity)}>Add to cart</Button>
                <Button size="lg" variant="soft" className="flex-1" onClick={buyNow}>Buy now</Button>
              </div>
              <div className="mt-3 flex flex-wrap gap-3">
                <Button asChild variant="whatsapp" size="lg" className="flex-1">
                  <a href={whatsappHref(store.whatsapp, `Hi, I'm interested in the ${product.name} (${formatPrice(product.price)}). ${url}`)} target="_blank" rel="noopener noreferrer"><WhatsAppIcon /> Ask on WhatsApp</a>
                </Button>
                <Button variant="outline" size="icon" className="h-12 w-12 md:h-12 md:w-12" onClick={share} aria-label="Share this product"><Share2 aria-hidden="true" /></Button>
              </div>

              {product.description && (
                <section className="mt-10 border-t pt-8">
                  <h2 className="text-2xl font-semibold">About this product</h2>
                  <p className="mt-3 whitespace-pre-line text-lg leading-relaxed text-prose">{product.description}</p>
                </section>
              )}
              <dl className="mt-8 divide-y border-y">
                {facts.map(([k, v]) => <div key={k} className="flex justify-between gap-6 py-3.5"><dt className="text-muted-foreground">{k}</dt><dd className="text-right font-medium">{v}</dd></div>)}
              </dl>
              <p className="mt-6 text-muted-foreground">
                Want to see it first? Visit us at {store.address}. {store.hours}.{" "}
                <a href={store.directionsHref} target="_blank" rel="noopener noreferrer" className="font-medium text-foreground underline underline-offset-4">Directions</a>
              </p>
            </div>
          </div>
        </div>
      </div>

      {more.length > 0 && (
        <Chapter tone="canvas" className="pb-28 lg:pb-24">
          <SectionHeading title={related.length ? `More ${group.title.toLowerCase()}` : "Also in the shop"} link={{ label: "See all", path: related.length ? `/category/${group.slug}` : "/category/all" }} />
          <div className={`${productGrid} [&_.bg-canvas]:bg-white`}>{more.map((p) => <ProductCard key={p.id} product={p} />)}</div>
        </Chapter>
      )}

      <div className="safe-area-bottom sticky bottom-0 z-40 border-t bg-background sm:hidden">
        <div className="flex gap-3 p-3">
          <Button size="lg" variant="soft" className="flex-1" onClick={buyNow}>Buy now</Button>
          <Button size="lg" className="flex-1" onClick={() => add(product, quantity)}>Add to cart</Button>
        </div>
      </div>
    </>
  );
}
