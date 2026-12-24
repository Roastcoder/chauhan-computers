import { useState } from "react";
import { ExternalLink, FileText, Pencil, Plus, Trash2 } from "lucide-react";
import { FormField } from "@/components/form-field";
import { DataTable } from "@/components/panel/DataTable";
import { ImageField } from "@/components/panel/ImageField";
import { Confirm, EmptyState, FormSheet, IconButton, PageHeader, Panel, QueryView, SearchInput, SelectField, StatusBadge, Toolbar } from "@/components/panel/ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useAdminBlogs, type Blog } from "@/hooks/use-blogs";
import { useAction } from "@/hooks/use-panel";
import { api } from "@/integrations/supabase/client";
import { formatDate } from "@/lib/format";

const BLANK = { id: "", title: "", excerpt: "", content: "", featured_image: "", author: "Admin", status: "published" };
type Draft = typeof BLANK;

export default function AdminBlogs() {
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<Draft | null>(null);
  const query = useAdminBlogs();
  const posts = query.data || [];
  const rows = posts.filter((b) => b.title.toLowerCase().includes(search.trim().toLowerCase()));
  const remove = useAction<string>({ run: (id) => api.delete(`/blogs/${id}`), refresh: ["blogs", "blog"], success: "Post deleted" });
  const edit = (b: Blog) => setEditing({ id: b.id, title: b.title, excerpt: b.excerpt || "", content: b.content || "", featured_image: b.featured_image || "", author: b.author || "Admin", status: b.status });

  return (
    <>
      <PageHeader title="Blog" intro="Buying advice and repair tips. Drafts stay private until you publish them."><Button onClick={() => setEditing(BLANK)}><Plus /> Write a post</Button></PageHeader>
      {posts.length > 0 && <Toolbar><SearchInput value={search} onChange={setSearch} label="Search titles" /></Toolbar>}
      <Panel flush>
        <QueryView queries={[query]}>
          {rows.length ? (
            <DataTable label="Blog posts" rows={rows} rowKey={(b) => b.id} onOpen={edit} columns={[
              { header: "Title", cell: (b) => (
                <span className="flex items-center gap-3">
                  {b.featured_image ? <img src={b.featured_image} alt="" loading="lazy" className="h-12 w-16 shrink-0 rounded-sm bg-canvas object-cover" /> : <span className="h-12 w-16 shrink-0 rounded-sm bg-muted" />}
                  <span>{b.title}</span>
                </span>
              ) },
              { header: "Author", cell: (b) => b.author },
              { header: "Written", cell: (b) => <span className="whitespace-nowrap">{formatDate(b.created_at)}</span> },
              { header: "Status", cell: (b) => <StatusBadge status={b.status} /> },
            ]} actions={(b) => (
              <>
                {b.status === "published" && <a href={`/blog/${b.slug}`} target="_blank" rel="noopener noreferrer" aria-label={`View ${b.title}`} title="View on the website" className="flex h-11 w-11 items-center justify-center rounded-full text-muted-foreground hover:bg-accent hover:text-foreground lg:h-9 lg:w-9"><ExternalLink className="h-[18px] w-[18px]" strokeWidth={1.75} /></a>}
                <IconButton icon={Pencil} label={`Edit ${b.title}`} onClick={() => edit(b)} />
                <Confirm title={`Delete “${b.title}”?`} text="This can't be undone. Turn it into a draft instead to take it off the website." onConfirm={() => remove.mutate(b.id)}>
                  <IconButton icon={Trash2} label={`Delete ${b.title}`} danger />
                </Confirm>
              </>
            )} />
          ) : <EmptyState icon={FileText} title={posts.length ? "No posts match" : "No posts yet"} text={posts.length ? "Try another search." : undefined} />}
        </QueryView>
      </Panel>
      {editing && <PostForm key={editing.id} post={editing} onClose={() => setEditing(null)} />}
    </>
  );
}

function PostForm({ post, onClose }: { post: Draft; onClose: () => void }) {
  const [form, setForm] = useState(post);
  const [tried, setTried] = useState(false);
  const set = (key: keyof Draft) => (e: { target: { value: string } }) => setForm((f) => ({ ...f, [key]: e.target.value }));
  const save = useAction({
    run: () => { const { id, ...body } = form; return id ? api.put(`/blogs/${id}`, body) : api.post("/blogs", body); },
    refresh: ["blogs", "blog"], success: form.status === "published" ? "Post published" : "Draft saved", onDone: onClose,
  });
  return (
    <FormSheet open wide onClose={onClose} title={post.id ? "Edit post" : "Write a post"} pending={save.isPending} submitLabel={form.status === "published" ? "Publish" : "Save draft"}
      onSubmit={() => { setTried(true); if (form.title.trim() && form.content.trim()) save.mutate(); }}>
      <FormField label="Title" hint={post.id ? "Changing the title also changes the post's link." : undefined} error={tried && !form.title.trim() ? "Enter a title." : undefined}><Input value={form.title} onChange={set("title")} /></FormField>
      <FormField label="Summary" optional hint="Shown in the blog list."><Textarea rows={2} value={form.excerpt} onChange={set("excerpt")} /></FormField>
      <FormField label="Post" hint="HTML works here, such as <h2> for headings and <p> for paragraphs." error={tried && !form.content.trim() ? "Write something first." : undefined}>
        <Textarea rows={14} className="font-mono text-sm" value={form.content} onChange={set("content")} />
      </FormField>
      <ImageField label="Main picture" value={form.featured_image} onChange={(featured_image) => setForm((f) => ({ ...f, featured_image }))} />
      <div className="grid gap-5 sm:grid-cols-2">
        <FormField label="Author"><Input value={form.author} onChange={set("author")} /></FormField>
        <FormField label="Status"><SelectField value={form.status} onChange={set("status")}><option value="published">Published</option><option value="draft">Draft</option></SelectField></FormField>
      </div>
    </FormSheet>
  );
}
