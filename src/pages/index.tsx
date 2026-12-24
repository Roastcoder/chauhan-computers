import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/integrations/supabase/client";
import { useProducts } from "@/hooks/use-products";
import { usePublicSetting } from "@/hooks/use-store-info";
import { useReveal } from "@/hooks/use-reveal";
import { useServices } from "@/hooks/use-services";
import { errorMessage } from "@/lib/format";
import { BudgetFinder } from "@/components/home/BudgetFinder";
import { Offers } from "@/components/home/Offers";
import { RangeSwitcher } from "@/components/home/RangeSwitcher";
import { ContactSection } from "@/components/ContactSection";
import { ProductCard, ProductGridSkeleton, productGrid } from "@/components/ProductCard";
import { SEO } from "@/components/SEO";
import { FormField } from "@/components/form-field";
import { Chapter, SectionHeading } from "@/components/store/layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import heroLaptop from "@/assets/dell-laptop.png";
import heroMac from "@/assets/macbook.png";
import mark from "@/assets/logo-mark.png";

const RATINGS = [
  { name: "Google", score: "4.8", href: "https://www.google.com/search?q=Chauhan+Computers+Jaipur" },
  { name: "JustDial", score: "4.7", href: "https://www.justdial.com/Jaipur/Chauhan-Computers" },
];

const REELS = [
  { id: "DWlIY8jD5ji", caption: "Happy customer review" },
  { id: "DWMHXMdB8qr", caption: "Laptop unboxing" },
  { id: "DWv6jbmDy2E", caption: "Inside our service desk" },
  { id: "DWOC_klBekI", caption: "Customer feedback" },
];

function Hero() {
  const config = usePublicSetting<{ headline?: string; subheadline?: string; cta_text?: string; cta_link?: string }>("hero_config", {});
  return (
    <section data-chapter className="on-ink relative -mt-16 flex flex-col overflow-hidden bg-ink pt-16 text-white lg:-mt-[72px] lg:h-svh lg:max-h-[980px] lg:min-h-[680px] lg:pt-[72px]">
      <div className="wrap relative z-10 pt-8 lg:pt-10">
        <h1 className="display text-[clamp(3.4rem,12.6vw,11.5rem)] leading-[0.94]">{config.headline || "New laptop. Or this one, fixed."}</h1>
      </div>
      <div className="wrap grid flex-1 gap-8 pt-6 lg:min-h-0 lg:grid-cols-12 lg:pt-8">
        <div className="relative z-10 lg:col-span-5">
          <p className="max-w-[36ch] text-xl leading-normal lg:text-2xl">
            {config.subheadline || "Laptops, desktops and printers from our shop in Malviya Nagar, Jaipur. We repair them too."}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg" className="bg-white text-ink hover:bg-white/90">
              <Link to={config.cta_link?.startsWith("/") ? config.cta_link : "/category/laptops"}>{config.cta_text || "Shop laptops"}</Link>
            </Button>
            <Button asChild size="lg" className="bg-ink-border text-white hover:bg-ink-border/80"><Link to="/services">Book a repair</Link></Button>
          </div>
        </div>
        <div className="relative h-[74vw] sm:h-[56vw] lg:col-span-7 lg:h-auto lg:min-h-0" aria-hidden="true">
          <img src={mark} alt="" className="absolute left-1/2 top-1/2 w-[125%] max-w-none -translate-x-1/2 -translate-y-1/2 opacity-[0.09]" />
          <img src={heroMac} alt="" width={1024} height={1024} className="absolute -right-[6%] top-[-8%] h-[78%] w-auto object-contain lg:-top-[16%] lg:h-[88%]" />
          <img src={heroLaptop} alt="" width={1024} height={1024} {...{ fetchpriority: "high" }} className="absolute -bottom-[14%] left-[-4%] h-[94%] w-auto object-contain lg:-bottom-[20%] lg:h-[108%]" />
        </div>
      </div>
    </section>
  );
}

function Repairs() {
  const services = useServices();
  if (!services.length) return null;
  return (
    <Chapter tone="ink" id="repairs">
      <h2 className="display text-[clamp(2.75rem,8vw,7.5rem)]" data-reveal>Broken? Bring it in.</h2>
      <p className="mt-5 max-w-[52ch] text-lg leading-relaxed lg:text-xl" data-reveal>
        Laptops, desktops and printers of any brand. Tell us what it is doing and bring it to the shop.
      </p>
      <ul className="mt-12 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:mt-16 lg:grid-cols-3">
        {services.slice(0, 6).map((s) => (
          <li key={s.id} data-reveal>
            <img src={s.image} alt="" loading="lazy" className="aspect-[4/3] w-full rounded-lg object-cover" />
            <h3 className="mt-4 text-2xl font-semibold">{s.name}</h3>
            <p className="mt-2 max-w-[44ch] text-base leading-relaxed text-ink-muted">{s.description}</p>
          </li>
        ))}
      </ul>
      <Button asChild size="lg" className="mt-12 bg-white text-ink hover:bg-white/90"><Link to="/services">Repairs and services</Link></Button>
    </Chapter>
  );
}

function Popular() {
  const { data: products = [], isLoading, isError, refetch } = useProducts();
  const picks = [...products.filter((p) => p.badge), ...products.filter((p) => !p.badge)].slice(0, 8);
  if (!isLoading && !isError && !picks.length) return null;
  return (
    <Chapter id="popular">
      <SectionHeading title="On the shelf now" link={{ label: "See all products", path: "/category/all" }} />
      {isLoading ? (
        <ProductGridSkeleton count={8} />
      ) : isError ? (
        <p className="text-lg">Products did not load. <button type="button" onClick={() => refetch()} className="font-semibold underline underline-offset-4">Try again</button></p>
      ) : (
        <div className={productGrid}>{picks.map((p) => <ProductCard key={p.id} product={p} />)}</div>
      )}
    </Chapter>
  );
}

function Proof() {
  return (
    <Chapter tone="soft" id="customers">
      <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
        <h2 className="display text-[clamp(2.75rem,8vw,7.5rem)] lg:col-span-7" data-reveal>In Jaipur since 2010</h2>
        <ul className="flex gap-10 lg:col-span-5 lg:justify-end" data-reveal>
          {RATINGS.map((r) => (
            <li key={r.name}>
              <a href={r.href} target="_blank" rel="noopener noreferrer" className="group block" aria-label={`Rated ${r.score} out of 5 on ${r.name}, opens in a new tab`}>
                <span className="display block text-6xl tabular-nums lg:text-7xl">{r.score}</span>
                <span className="mt-1 inline-flex items-center gap-1 text-lg underline-offset-4 group-hover:underline">on {r.name} <ArrowUpRight className="h-4 w-4" aria-hidden="true" /></span>
              </a>
            </li>
          ))}
        </ul>
      </div>
      <ul className="no-scrollbar -mx-4 mt-12 flex snap-x scroll-px-4 gap-4 overflow-x-auto px-4 sm:-mx-6 sm:px-6 lg:mx-0 lg:grid lg:grid-cols-4 lg:px-0" tabIndex={0} aria-label="Videos from our Instagram">
        {REELS.map((r) => (
          <li key={r.id} className="w-[74vw] max-w-[320px] shrink-0 snap-start lg:w-auto lg:max-w-none">
            <iframe src={`https://www.instagram.com/reel/${r.id}/embed`} title={r.caption} loading="lazy" allowFullScreen
              allow="encrypted-media; picture-in-picture" className="aspect-[9/16] w-full rounded-lg border-0 bg-white" />
            <a href={`https://www.instagram.com/reel/${r.id}/`} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex min-h-11 items-center gap-1 font-medium underline-offset-4 hover:underline">
              {r.caption} <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </li>
        ))}
      </ul>
    </Chapter>
  );
}

function Newsletter() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email)) return setError("Enter an email like name@example.com.");
    setError("");
    setState("sending");
    try {
      await api.post("/newsletter", { email });
      setState("done");
    } catch (err) {
      setState("idle");
      toast.error("Not signed up", { description: errorMessage(err) });
    }
  };

  return (
    <Chapter className="py-12 lg:py-16">
      <div className="grid items-end gap-6 lg:grid-cols-2">
        <h2 className="display text-3xl lg:text-5xl">New stock and offers, by email</h2>
        {state === "done" ? (
          <p role="status" className="text-lg font-medium">You're on the list.</p>
        ) : (
          <form onSubmit={submit} noValidate className="flex flex-col gap-3 sm:flex-row sm:items-start">
            <FormField label="Email address" error={error} className="flex-1">
              <Input type="email" inputMode="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className="h-12 md:h-12" />
            </FormField>
            <Button type="submit" size="lg" className="sm:mt-[26px]" disabled={state === "sending"}>{state === "sending" ? "Signing up" : "Sign up"}</Button>
          </form>
        )}
      </div>
    </Chapter>
  );
}

export default function Index() {
  const root = useReveal<HTMLDivElement>();
  const seo = usePublicSetting<{ title?: string; description?: string; keywords?: string }>("seo_config", {});
  return (
    <div ref={root}>
      <SEO
        title={seo.title || "Laptops, desktops and repairs in Jaipur"}
        description={seo.description || "Buy Dell, HP, Lenovo and Apple laptops, desktops, printers and accessories in Jaipur, or get yours repaired at our Malviya Nagar shop."}
        keywords={seo.keywords || "laptop store jaipur, computer repair jaipur, buy dell laptop jaipur, refurbished laptops jaipur"}
      />
      <Hero />
      <Offers />
      <BudgetFinder />
      <RangeSwitcher />
      <Repairs />
      <Popular />
      <Proof />
      <Newsletter />
      <ContactSection />
    </div>
  );
}
