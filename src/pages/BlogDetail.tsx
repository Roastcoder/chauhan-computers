import { Link, useParams } from "react-router-dom";
import { Newspaper, Share2 } from "lucide-react";
import { toast } from "sonner";
import { useBlog } from "@/hooks/use-blogs";
import { formatDate } from "@/lib/format";
import { SEO } from "@/components/SEO";
import { Breadcrumbs, Chapter, StoreEmpty } from "@/components/store/layout";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

/** Posts written as plain text keep their line breaks; HTML posts are left alone. */
const toHtml = (content: string) => (/<(p|h[1-6]|ul|ol|div|br|table|blockquote)\b/i.test(content) ? content : content.replace(/\n/g, "<br />"));

export default function BlogDetail() {
  const { slug = "" } = useParams<{ slug: string }>();
  const { data: blog, isLoading } = useBlog(slug);

  if (isLoading) {
    return <div className="wrap max-w-4xl space-y-6 py-14" aria-busy="true" aria-label="Loading post"><Skeleton className="h-16 w-5/6" /><Skeleton className="aspect-[2/1] w-full rounded-lg" /><Skeleton className="h-40 w-full" /></div>;
  }
  if (!blog) {
    return <StoreEmpty icon={Newspaper} title="We couldn't find that post" text="It may have been removed."><Button asChild><Link to="/blog">All posts</Link></Button></StoreEmpty>;
  }

  const share = async () => {
    try {
      if (navigator.share) await navigator.share({ title: blog.title, url: window.location.href });
      else {
        await navigator.clipboard.writeText(window.location.href);
        toast.success("Link copied");
      }
    } catch (e) {
      if ((e as Error).name !== "AbortError") toast.error("Could not copy the link");
    }
  };

  return (
    <>
      <SEO title={blog.title} description={blog.excerpt} />
      <article data-chapter className="bg-background">
        <div className="wrap pb-16 pt-3 lg:pb-24">
          <Breadcrumbs items={[{ label: "Blog", path: "/blog" }, { label: blog.title }]} />
          <h1 className="display mt-6 max-w-5xl text-4xl sm:text-5xl lg:text-7xl">{blog.title}</h1>
          <div className="mt-6 flex items-center justify-between gap-4">
            <p className="text-lg text-muted-foreground">{[blog.author, formatDate(blog.published_at || blog.created_at)].filter(Boolean).join(", ")}</p>
            <Button variant="outline" onClick={share}><Share2 aria-hidden="true" /> Share</Button>
          </div>
          {blog.featured_image && <img src={blog.featured_image} alt="" className="mt-8 aspect-[3/2] w-full rounded-lg bg-canvas object-cover lg:aspect-[21/9]" />}
          <div className="prose prose-lg prose-neutral mx-auto mt-10 max-w-[68ch] prose-headings:font-display prose-headings:font-semibold prose-a:underline-offset-4 prose-img:rounded-lg prose-table:block prose-table:overflow-x-auto lg:mt-14 lg:prose-xl"
            dangerouslySetInnerHTML={{ __html: toHtml(blog.content || "") }} />
        </div>
      </article>
      <Chapter tone="soft">
        <h2 className="display text-[clamp(2.25rem,6vw,5rem)]">Got a question about yours?</h2>
        <div className="mt-8 flex flex-wrap gap-3"><Button asChild size="lg"><Link to="/contact">Ask us</Link></Button><Button asChild size="lg" variant="outline"><Link to="/blog">More posts</Link></Button></div>
      </Chapter>
    </>
  );
}
