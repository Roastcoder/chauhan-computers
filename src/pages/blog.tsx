import { Link } from "react-router-dom";
import { Newspaper } from "lucide-react";
import { useBlogs } from "@/hooks/use-blogs";
import { formatDate } from "@/lib/format";
import { SEO } from "@/components/SEO";
import { StoreEmpty } from "@/components/store/layout";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

export default function Blog() {
  const { data: blogs = [], isLoading, isError, refetch } = useBlogs();
  const [first, ...rest] = blogs;
  const cover = (src: string, cls: string) =>
    src ? <img src={src} alt="" loading="lazy" className={`${cls} w-full rounded-lg bg-canvas object-cover`} /> : null;

  return (
    <div data-chapter className="bg-background">
      <SEO title="Blog" description="Buying advice, repair tips and news from Chauhan Computers, Jaipur." keywords="laptop buying guide, computer tips, chauhan computers blog" />
      <div className="wrap pb-20 pt-8 lg:pb-28 lg:pt-14">
        <h1 className="display text-[clamp(3rem,9vw,8rem)]">Blog</h1>
        <p className="mt-4 max-w-[52ch] text-lg lg:text-xl">Buying advice and repair tips from the shop.</p>
        {isLoading ? (
          <div className="mt-12 grid gap-8 md:grid-cols-3" aria-busy="true" aria-label="Loading posts">{[0, 1, 2].map((i) => <div key={i}><Skeleton className="aspect-[3/2] w-full rounded-lg" /><Skeleton className="mt-4 h-7 w-4/5" /><Skeleton className="mt-3 h-4 w-full" /></div>)}</div>
        ) : isError ? (
          <StoreEmpty icon={Newspaper} title="Posts did not load"><Button onClick={() => refetch()}>Try again</Button></StoreEmpty>
        ) : !first ? (
          <StoreEmpty icon={Newspaper} title="No posts yet" text="Check back soon."><Button asChild><Link to="/category/all">Browse products</Link></Button></StoreEmpty>
        ) : (
          <>
            <article className="group relative mt-10 grid gap-6 lg:mt-14 lg:grid-cols-12 lg:items-center lg:gap-10">
              <div className="lg:col-span-7">{cover(first.featured_image, "aspect-[3/2]")}</div>
              <div className="lg:col-span-5">
                <h2 className="display text-4xl lg:text-5xl"><Link to={`/blog/${first.slug}`} className="underline-offset-4 after:absolute after:inset-0 group-hover:underline">{first.title}</Link></h2>
                <p className="mt-4 text-lg leading-relaxed">{first.excerpt}</p>
                <p className="mt-4 text-muted-foreground">{formatDate(first.published_at || first.created_at)}</p>
              </div>
            </article>
            {rest.length > 0 && (
              <ul className="mt-16 grid gap-x-6 gap-y-12 md:grid-cols-2 lg:mt-20 lg:grid-cols-3">
                {rest.map((b) => (
                  <li key={b.id} className="group relative">
                    {cover(b.featured_image, "aspect-[3/2]")}
                    <h2 className="mt-4 text-2xl font-semibold leading-tight"><Link to={`/blog/${b.slug}`} className="underline-offset-4 after:absolute after:inset-0 group-hover:underline">{b.title}</Link></h2>
                    <p className="mt-2 line-clamp-3 text-muted-foreground">{b.excerpt}</p>
                    <p className="mt-3 text-sm text-muted-foreground">{formatDate(b.published_at || b.created_at)}</p>
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </div>
    </div>
  );
}
