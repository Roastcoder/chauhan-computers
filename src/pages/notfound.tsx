import { Link } from "react-router-dom";
import { SEO } from "@/components/SEO";
import { PageHero } from "@/components/store/layout";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <>
      <SEO title="Page not found" />
      <PageHero title="That page isn't here" intro="The link may be old, or the address has a typo.">
        <div className="flex flex-wrap gap-3 pb-24">
          <Button asChild size="lg" className="bg-white text-ink hover:bg-white/90"><Link to="/">Go to the homepage</Link></Button>
          <Button asChild size="lg" className="bg-ink-border text-white hover:bg-ink-border/80"><Link to="/category/all">All products</Link></Button>
        </div>
      </PageHero>
    </>
  );
}
