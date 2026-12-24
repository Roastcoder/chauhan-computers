import { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { toast } from "sonner";
import { api } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { useCart } from "@/lib/cart";
import { errorMessage, formatPhone, formatPrice, phoneDigits, PHONE_PATTERN, PINCODE_PATTERN, telHref } from "@/lib/format";
import { usePublicSetting, useStoreInfo } from "@/hooks/use-store-info";
import { FormField } from "@/components/form-field";
import { SEO } from "@/components/SEO";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

interface RazorpayResponse {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}
interface RazorpayInstance {
  open: () => void;
  on: (event: "payment.failed", cb: (r: { error: { description: string } }) => void) => void;
}
declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => RazorpayInstance;
  }
}

type Address = { street: string; city: string; state: string; pincode: string; phone: string };

function validate(a: Address) {
  const e: Partial<Address> = {};
  if (a.street.trim().length < 5) e.street = "Enter your house number, street and area.";
  if (!a.city.trim()) e.city = "Enter your city.";
  if (!a.state.trim()) e.state = "Enter your state.";
  if (!PINCODE_PATTERN.test(a.pincode)) e.pincode = "Enter a 6 digit PIN code.";
  if (!PHONE_PATTERN.test(phoneDigits(a.phone))) e.phone = "Enter a 10 digit mobile number.";
  return e;
}

export default function Checkout() {
  const { items, total, clearCart } = useCart();
  const { user } = useAuth();
  const store = useStoreInfo();
  const razorpay = usePublicSetting<{ key_id?: string }>("razorpay_config", {});
  const [address, setAddress] = useState<Address>({ street: "", city: "Jaipur", state: "Rajasthan", pincode: "", phone: phoneDigits(user?.phone) });
  const [errors, setErrors] = useState<Partial<Address>>({});
  const [step, setStep] = useState<"form" | "starting" | "paying" | "verifying" | "done">("form");
  const [problem, setProblem] = useState("");

  if (step === "done") {
    return (
      <div data-chapter className="bg-ink text-white on-ink">
        <SEO title="Order placed" description="Your order with Chauhan Computers." />
        <div className="wrap py-20 lg:py-32">
          <h1 className="display text-[clamp(3rem,9vw,8rem)]">Order placed. Thank you.</h1>
          <p className="mt-6 max-w-[48ch] text-xl">We've received your payment. You can follow the order from your account, and we'll call if we need anything.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg" className="bg-white text-ink hover:bg-white/90"><Link to={user?.role === "customer" ? "/customer/orders" : "/"}>{user?.role === "customer" ? "See my orders" : "Back to home"}</Link></Button>
            <Button asChild size="lg" className="bg-ink-border text-white hover:bg-ink-border/80"><Link to="/category/all">Keep shopping</Link></Button>
          </div>
        </div>
      </div>
    );
  }
  if (!items.length) return <Navigate to="/cart" replace />;

  const busy = step !== "form";
  const field = (key: keyof Address) => ({
    name: key,
    value: address[key],
    disabled: busy,
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setAddress({ ...address, [key]: e.target.value });
      if (errors[key]) setErrors({ ...errors, [key]: undefined });
    },
  });

  const pay = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const found = validate(address);
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) {
      (e.currentTarget.elements.namedItem(first) as HTMLElement | null)?.focus();
      return;
    }
    if (!window.Razorpay) {
      setProblem("The payment window did not load. Check your connection, refresh the page and try again.");
      return;
    }
    setProblem("");
    setStep("starting");
    try {
      const phone = phoneDigits(address.phone);
      const order = await api.post("/orders", {
        amount: total,
        currency: "INR",
        receipt: `rcpt_${Date.now()}`,
        shipping_address: `${address.street.trim()}, ${address.city.trim()}, ${address.state.trim()} - ${address.pincode}`,
        customer_phone: phone,
        items: items.map((i) => ({ product_id: i.product.id, price: i.product.price, quantity: i.quantity })),
      });
      // The window can be closed after a payment went through; only an unpaid order is cancelled.
      let paid = false;
      const cancel = (body: object) => api.post(`/orders/${order.id}/cancel`, body).catch((err) => console.error("Could not cancel order", err));

      const checkout = new window.Razorpay({
        key: razorpay.key_id || import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount: order.amount,
        currency: order.currency,
        name: store.name,
        description: `${items.length === 1 ? items[0].product.name : `${items.length} products`}`,
        image: `${window.location.origin}/logo-cc.png`,
        order_id: order.id,
        prefill: { name: user?.full_name || "", email: user?.email, contact: phone },
        theme: { color: "#0e0e0e" },
        handler: async (response: RazorpayResponse) => {
          paid = true;
          setStep("verifying");
          try {
            const result = await api.post("/verify-payment", {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });
            if (!result.success) throw new Error("not verified");
            clearCart();
            setStep("done");
            window.scrollTo(0, 0);
          } catch {
            setStep("form");
            setProblem(`We could not confirm your payment. If money left your account, don't pay again. Call us on ${formatPhone(store.phone)} with payment ID ${response.razorpay_payment_id}.`);
          }
        },
        modal: {
          ondismiss: () => {
            if (paid) return;
            setStep("form");
            toast("Payment cancelled", { description: "Your cart is still here." });
            cancel({});
          },
        },
      });
      checkout.on("payment.failed", (r) => {
        setStep("form");
        setProblem(`Payment failed: ${r.error.description}`);
        cancel({ status: "failed" });
      });
      setStep("paying");
      checkout.open();
    } catch (err) {
      setStep("form");
      setProblem(errorMessage(err));
    }
  };

  const button = { form: `Pay ${formatPrice(total)}`, starting: "Opening payment", paying: "Waiting for payment", verifying: "Confirming payment", done: "" }[step];

  return (
    <div data-chapter className="bg-canvas">
      <SEO title="Checkout" description="Checkout at Chauhan Computers." />
      <div className="wrap pb-16 pt-8 lg:pb-24 lg:pt-14">
        <h1 className="display text-[clamp(3rem,8vw,7rem)]">Checkout</h1>
        <form onSubmit={pay} noValidate className="mt-8 grid gap-6 lg:grid-cols-[1fr_24rem] lg:items-start">
          <section className="card p-5 sm:p-8" aria-labelledby="address">
            <h2 id="address" className="text-2xl font-semibold">Where should it go?</h2>
            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              <FormField label="House number, street and area" error={errors.street} className="sm:col-span-2"><Textarea rows={2} autoComplete="street-address" {...field("street")} /></FormField>
              <FormField label="PIN code" error={errors.pincode}><Input inputMode="numeric" maxLength={6} autoComplete="postal-code" {...field("pincode")} /></FormField>
              <FormField label="City" error={errors.city}><Input autoComplete="address-level2" {...field("city")} /></FormField>
              <FormField label="State" error={errors.state}><Input autoComplete="address-level1" {...field("state")} /></FormField>
              <FormField label="Mobile number" hint="For delivery updates." error={errors.phone}><Input type="tel" inputMode="tel" autoComplete="tel-national" {...field("phone")} /></FormField>
            </div>
          </section>

          <section className="card p-6 lg:sticky lg:top-24" aria-labelledby="order">
            <div className="flex items-baseline justify-between"><h2 id="order" className="text-2xl font-semibold">Your order</h2><Link to="/cart" className="inline-flex min-h-11 items-center font-medium underline underline-offset-4">Edit</Link></div>
            <ul className="mt-2 divide-y">
              {items.map(({ product, quantity }) => (
                <li key={product.id} className="flex items-center gap-3 py-3">
                  {product.image && <img src={product.image} alt="" className="h-14 w-14 shrink-0 rounded-md bg-canvas object-contain p-1.5 mix-blend-multiply" />}
                  <span className="min-w-0 flex-1"><span className="line-clamp-2 text-sm font-medium">{product.name}</span><span className="text-sm text-muted-foreground">Quantity {quantity}</span></span>
                  <span className="text-sm font-semibold tabular-nums">{formatPrice(product.price * quantity)}</span>
                </li>
              ))}
            </ul>
            <p className="flex justify-between border-t pt-4 text-xl font-semibold tabular-nums"><span>Total</span><span>{formatPrice(total)}</span></p>
            {problem && <p role="alert" className="mt-4 rounded-md bg-danger-soft p-4 text-sm font-medium text-danger">{problem}</p>}
            <Button type="submit" size="lg" className="mt-6 w-full" disabled={busy}>{button}</Button>
            <p className="mt-3 text-sm text-muted-foreground">Payment is taken by Razorpay. Need help? Call <a href={telHref(store.phone)} className="font-medium text-foreground underline underline-offset-4">{formatPhone(store.phone)}</a>.</p>
          </section>
        </form>
      </div>
    </div>
  );
}
