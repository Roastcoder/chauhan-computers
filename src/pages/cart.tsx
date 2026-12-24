import { Link } from "react-router-dom";
import { ImageOff, ShoppingBag } from "lucide-react";
import { toast } from "sonner";
import { useCart } from "@/lib/cart";
import { useAuth } from "@/lib/auth";
import { formatPrice, plural } from "@/lib/format";
import { Quantity } from "@/components/Quantity";
import { SEO } from "@/components/SEO";
import { StoreEmpty } from "@/components/store/layout";
import { Button } from "@/components/ui/button";

export default function Cart() {
  const { items, total, count, updateQuantity, removeItem, addItem } = useCart();
  const { user } = useAuth();

  if (!items.length) {
    return (
      <div data-chapter className="bg-background">
        <SEO title="Cart" description="Your cart at Chauhan Computers." />
        <StoreEmpty icon={ShoppingBag} title="Your cart is empty" text="Add something and it will wait for you here.">
          <Button asChild size="lg"><Link to="/category/laptops">Shop laptops</Link></Button>
          <Button asChild size="lg" variant="outline"><Link to="/category/all">All products</Link></Button>
        </StoreEmpty>
      </div>
    );
  }

  return (
    <div data-chapter className="bg-canvas">
      <SEO title="Cart" description="Your cart at Chauhan Computers." />
      <div className="wrap pb-16 pt-8 lg:pb-24 lg:pt-14">
        <h1 className="display text-[clamp(3rem,8vw,7rem)]">Cart</h1>
        <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_24rem] lg:items-start">
          <ul className="card divide-y px-4 sm:px-6">
            {items.map(({ product, quantity }) => (
              <li key={product.id} className="grid grid-cols-[5.5rem_1fr] gap-4 py-5 sm:grid-cols-[8rem_1fr] sm:gap-6">
                <Link to={`/product/${product.id}`} tabIndex={-1} aria-hidden="true" className="flex aspect-square items-center justify-center self-start rounded-md bg-canvas p-2">
                  {product.image ? <img src={product.image} alt="" className="h-full w-full object-contain mix-blend-multiply" /> : <ImageOff className="h-6 w-6 text-muted-foreground" />}
                </Link>
                <div className="flex min-w-0 flex-col">
                  <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-1">
                    <h2 className="min-w-0 font-sans text-base font-semibold tracking-normal sm:text-lg"><Link to={`/product/${product.id}`} className="underline-offset-4 hover:underline">{product.name}</Link></h2>
                    <p className="font-semibold tabular-nums sm:text-lg">{formatPrice(product.price * quantity)}</p>
                  </div>
                  {quantity > 1 && <p className="text-sm tabular-nums text-muted-foreground">{formatPrice(product.price)} each</p>}
                  <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-3">
                    <Quantity value={quantity} onChange={(q) => updateQuantity(product.id, q)} label={`Quantity of ${product.name}`} />
                    <Button variant="ghost" onClick={() => {
                      removeItem(product.id);
                      toast("Removed from cart", { description: product.name, action: { label: "Undo", onClick: () => addItem(product, quantity) } });
                    }} aria-label={`Remove ${product.name}`}>Remove</Button>
                  </div>
                </div>
              </li>
            ))}
          </ul>

          <section aria-labelledby="summary" className="card p-6 lg:sticky lg:top-24">
            <h2 id="summary" className="text-2xl font-semibold">Summary</h2>
            <dl className="mt-4 space-y-2 tabular-nums">
              <div className="flex justify-between"><dt>{plural(count, "item")}</dt><dd>{formatPrice(total)}</dd></div>
              <div className="flex justify-between border-t pt-4 text-xl font-semibold"><dt>Total</dt><dd>{formatPrice(total)}</dd></div>
            </dl>
            <Button asChild size="lg" className="mt-6 w-full"><Link to="/checkout">Check out</Link></Button>
            {!user && <p className="mt-3 text-sm text-muted-foreground">You'll sign in first. Your cart is kept.</p>}
            <Button asChild variant="link" className="mt-2 w-full"><Link to="/category/all">Keep shopping</Link></Button>
          </section>
        </div>
      </div>
    </div>
  );
}
