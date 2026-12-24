import { Link } from "react-router-dom";
import { Star } from "lucide-react";
import { usePublicSetting, useStoreInfo } from "@/hooks/use-store-info";
import { useReveal } from "@/hooks/use-reveal";
import { SEO } from "@/components/SEO";
import { Chapter, PageHero } from "@/components/store/layout";
import { Button } from "@/components/ui/button";
import shop from "@/assets/login-hero.jpg";

const team = [
  { name: "Rajesh Chauhan", role: "Founder and CEO", bio: "Started Chauhan Computers after 15 years in the trade." },
  { name: "Meera Chauhan", role: "Operations", bio: "Runs the shop day to day and looks after customers." },
  { name: "Amit Verma", role: "Technical lead", bio: "Certified hardware engineer for laptops, desktops and CCTV." },
];

interface Testimonial {
  name: string;
  role?: string;
  text: string;
  rating?: number;
  visible?: boolean;
}

export default function About() {
  const root = useReveal<HTMLDivElement>();
  const store = useStoreInfo();
  const testimonials = usePublicSetting<Testimonial[]>("testimonials", []).filter((t) => t.visible !== false && t.text);

  return (
    <div ref={root}>
      <SEO title="About us" description="Chauhan Computers has sold and repaired computers in Jaipur since 2010." keywords="about chauhan computers, laptop dealer jaipur, trusted computer store jaipur" />
      <PageHero title="A computer shop in Jaipur, since 2010" />
      <Chapter>
        <div className="grid gap-10 lg:grid-cols-12">
          <img src={shop} alt="Shelves of laptops inside the shop" width={960} height={1280} className="aspect-[4/5] w-full rounded-lg object-cover lg:col-span-5" data-reveal />
          <div className="self-center text-xl leading-relaxed lg:col-span-6 lg:col-start-7 lg:text-2xl" data-reveal>
            <p className="whitespace-pre-line">
              {store.about_text || "We sell laptops, desktops, printers and accessories to homes, students and offices, and we repair what we sell and what we don't. Come in with a budget or a problem and we'll work from there."}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg"><Link to="/contact">Visit or call</Link></Button>
              <Button asChild size="lg" variant="outline"><Link to="/services">What we repair</Link></Button>
            </div>
          </div>
        </div>
      </Chapter>
      <Chapter tone="canvas">
        <h2 className="display text-[clamp(2.75rem,8vw,7rem)]" data-reveal>Who you'll meet</h2>
        <ul className="mt-10 grid gap-10 md:grid-cols-3 lg:mt-14">
          {team.map((m) => (
            <li key={m.name} data-reveal className="border-t-2 border-ink pt-5">
              <h3 className="text-2xl font-semibold lg:text-3xl">{m.name}</h3>
              <p className="mt-1 text-lg text-muted-foreground">{m.role}</p>
              <p className="mt-4 max-w-[36ch] text-lg leading-relaxed">{m.bio}</p>
            </li>
          ))}
        </ul>
      </Chapter>
      {testimonials.length > 0 && (
        <Chapter tone="soft">
          <h2 className="display text-[clamp(2.75rem,8vw,7rem)]" data-reveal>What customers say</h2>
          <ul className="mt-10 grid gap-6 md:grid-cols-2 lg:mt-14 lg:grid-cols-3">
            {testimonials.map((t, i) => (
              <li key={i} data-reveal className="rounded-lg bg-white p-6 lg:p-8">
                <figure className="flex h-full flex-col">
                  {!!t.rating && (
                    <p className="mb-4 flex gap-0.5" role="img" aria-label={`${t.rating} out of 5`}>
                      {Array.from({ length: Math.min(5, Math.round(t.rating)) }, (_, n) => <Star key={n} className="h-4 w-4 fill-amber-400 text-amber-500" aria-hidden="true" />)}
                    </p>
                  )}
                  <blockquote className="text-lg leading-relaxed">{t.text}</blockquote>
                  <figcaption className="mt-auto pt-6"><span className="block font-semibold">{t.name}</span>{t.role && <span className="text-muted-foreground">{t.role}</span>}</figcaption>
                </figure>
              </li>
            ))}
          </ul>
        </Chapter>
      )}
    </div>
  );
}
