import { Link } from "react-router-dom";
import { useServices } from "@/hooks/use-services";
import { useReveal } from "@/hooks/use-reveal";
import { useStoreInfo } from "@/hooks/use-store-info";
import { formatPhone, telHref, whatsappHref } from "@/lib/format";
import { WhatsAppIcon } from "@/components/icons";
import { SEO } from "@/components/SEO";
import { Chapter, PageHero } from "@/components/store/layout";
import { Button } from "@/components/ui/button";

export default function Services() {
  const services = useServices();
  const store = useStoreInfo();
  const root = useReveal<HTMLDivElement>();
  const line = store.phone3 || store.phone;

  return (
    <div ref={root}>
      <SEO title="Repairs and services" description="Laptop, desktop and printer repair at our shop in Malviya Nagar, Jaipur." keywords="laptop repair services jaipur, desktop repair jaipur, computer maintenance, printer repair jaipur" />
      <PageHero title="Bring it in. We'll take a look." intro="Laptops, desktops and printers of any brand. Call or message first and we'll tell you what to bring.">
        <div className="flex flex-wrap gap-3">
          <Button asChild size="lg" className="bg-white text-ink hover:bg-white/90"><a href={telHref(line)}>Call {formatPhone(line)}</a></Button>
          <Button asChild size="lg" className="bg-ink-border text-white hover:bg-ink-border/80">
            <a href={whatsappHref(store.whatsapp, "Hi, I need a repair.")} target="_blank" rel="noopener noreferrer"><WhatsAppIcon /> WhatsApp</a>
          </Button>
        </div>
      </PageHero>
      <div data-chapter className="bg-white">
        {services.map((s, i) => (
          <section key={s.id} className={i % 2 ? "bg-canvas" : "bg-white"}>
            <div className="wrap grid gap-6 py-10 lg:grid-cols-12 lg:items-center lg:gap-10 lg:py-16">
              <img src={s.image} alt="" loading={i ? "lazy" : "eager"} className="aspect-[4/3] w-full rounded-lg object-cover lg:col-span-5" data-reveal />
              <div className="lg:col-span-6 lg:col-start-7" data-reveal>
                <h2 className="display text-4xl lg:text-6xl">{s.name}</h2>
                <p className="mt-4 max-w-[52ch] text-lg leading-relaxed lg:text-xl">{s.description}</p>
                <Button asChild size="lg" variant="outline" className="mt-6">
                  <a href={whatsappHref(store.whatsapp, `Hi, I need help with ${s.name.toLowerCase()}.`)} target="_blank" rel="noopener noreferrer">Ask about {s.name.toLowerCase().replace(/^cpu/, "CPU")}</a>
                </Button>
              </div>
            </div>
          </section>
        ))}
      </div>
      <Chapter tone="soft">
        <h2 className="display text-[clamp(2.25rem,6vw,5.5rem)]" data-reveal>Setting up an office?</h2>
        <p className="mt-5 max-w-[52ch] text-lg lg:text-xl" data-reveal>We also do custom PC builds, network setup and IT advice for businesses.</p>
        <Button asChild size="lg" className="mt-8"><Link to="/contact">Tell us what you need</Link></Button>
      </Chapter>
    </div>
  );
}
