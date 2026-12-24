import { useState } from "react";
import { ImageIcon, Pencil, Plus, Trash2 } from "lucide-react";
import { FormField } from "@/components/form-field";
import { ImageField } from "@/components/panel/ImageField";
import { Confirm, EmptyState, FormSheet, IconButton, PageHeader, Panel, QueryView, SelectField, StatusBadge, SwitchRow } from "@/components/panel/ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { useAction, useApi } from "@/hooks/use-panel";
import { api } from "@/integrations/supabase/client";
import { humanize } from "@/lib/format";

interface Banner {
  id: string;
  title: string;
  subtitle: string;
  image_url: string;
  cta_text: string;
  cta_link: string;
  page: string;
  position: number;
  is_active: boolean;
  banner_type: string;
}

const BLANK: Banner = { id: "", title: "", subtitle: "", image_url: "", cta_text: "Shop now", cta_link: "/category/all", page: "home", position: 0, is_active: true, banner_type: "hero" };
const REFRESH = ["banners-all", "banners"];

export default function AdminBanners() {
  const [editing, setEditing] = useState<Banner | null>(null);
  const query = useApi<Banner[]>("banners-all", "/banners/all");
  const toggle = useAction<Banner>({ run: (b) => api.put(`/banners/${b.id}`, { is_active: !b.is_active }), refresh: REFRESH, success: (b) => (b.is_active ? "Banner hidden" : "Banner is live") });
  const remove = useAction<string>({ run: (id) => api.delete(`/banners/${id}`), refresh: REFRESH, success: "Banner deleted" });

  return (
    <>
      <PageHeader title="Banners" intro="Offers that rotate on the home page. With none switched on, that section stays off the page.">
        <Button onClick={() => setEditing({ ...BLANK, position: query.data?.length || 0 })}><Plus /> Add banner</Button>
      </PageHeader>
      <QueryView queries={[query]}>
        {query.data?.length ? (
          <ul className="grid gap-4 md:grid-cols-2 lg:gap-6">
            {query.data.map((b) => (
              <li key={b.id} className="card overflow-hidden">
                <img src={b.image_url} alt="" className={`aspect-[8/3] w-full bg-muted object-cover ${b.is_active ? "" : "opacity-40"}`} />
                <div className="flex items-start gap-3 p-4">
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold">{b.title || "Untitled banner"}</p>
                    {b.subtitle && <p className="text-sm text-muted-foreground">{b.subtitle}</p>}
                    <p className="mt-1 text-sm text-muted-foreground">
                      {b.page === "home" ? `Place ${b.position}` : <>Set to the {humanize(b.page).toLowerCase()} page, which doesn't show banners</>}
                    </p>
                    {!b.is_active && <p className="mt-2"><StatusBadge status="hidden" /></p>}
                  </div>
                  <div className="flex items-center">
                    <Switch className="mr-1" checked={b.is_active} disabled={toggle.isPending} aria-label={`Show ${b.title || "banner"}`} onCheckedChange={() => toggle.mutate(b)} />
                    <IconButton icon={Pencil} label={`Edit ${b.title || "banner"}`} onClick={() => setEditing(b)} />
                    <Confirm title="Delete this banner?" text="This can't be undone. Switch it off instead if you may want it again." onConfirm={() => remove.mutate(b.id)}>
                      <IconButton icon={Trash2} label={`Delete ${b.title || "banner"}`} danger />
                    </Confirm>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        ) : <Panel><EmptyState icon={ImageIcon} title="No banners yet" text="Upload a wide picture, about 1600 by 600 pixels, to announce an offer." /></Panel>}
      </QueryView>
      {editing && <BannerForm key={editing.id} banner={editing} onClose={() => setEditing(null)} />}
    </>
  );
}

function BannerForm({ banner, onClose }: { banner: Banner; onClose: () => void }) {
  const [form, setForm] = useState(banner);
  const [tried, setTried] = useState(false);
  const save = useAction({
    run: () => { const { id, ...body } = form; return id ? api.put(`/banners/${id}`, body) : api.post("/banners", body); },
    refresh: REFRESH, success: "Banner saved", onDone: onClose,
  });
  const set = (key: keyof Banner) => (e: { target: { value: string } }) => setForm((f) => ({ ...f, [key]: e.target.value }));
  return (
    <FormSheet open onClose={onClose} title={banner.id ? "Edit banner" : "Add a banner"} pending={save.isPending} onSubmit={() => { setTried(true); if (form.image_url) save.mutate(); }}>
      <ImageField label="Picture" value={form.image_url} onChange={(image_url) => setForm((f) => ({ ...f, image_url }))} error={tried && !form.image_url ? "Add a picture." : undefined} hint="Wide pictures work best, about 1600 by 600 pixels." />
      <FormField label="Title" optional><Input value={form.title} onChange={set("title")} /></FormField>
      <FormField label="Text under the title" optional><Input value={form.subtitle} onChange={set("subtitle")} /></FormField>
      <div className="grid gap-5 sm:grid-cols-2">
        <FormField label="Button text"><Input value={form.cta_text} onChange={set("cta_text")} /></FormField>
        <FormField label="Button link"><Input value={form.cta_link} onChange={set("cta_link")} /></FormField>
        <FormField label="Group" hint="Main banners come before promos."><SelectField value={form.banner_type} onChange={set("banner_type")}><option value="hero">Main</option><option value="promo">Promo</option></SelectField></FormField>
        <FormField label="Place" hint="Lower numbers come first."><Input type="number" value={form.position} onChange={(e) => setForm({ ...form, position: parseInt(e.target.value) || 0 })} /></FormField>
      </div>
      {form.page !== "home" && <SwitchRow label="Move to the home page" text="Only the home page shows banners now." checked={false} onChange={() => setForm({ ...form, page: "home" })} />}
      <SwitchRow label="Show on the website" checked={form.is_active} onChange={(is_active) => setForm({ ...form, is_active })} />
    </FormSheet>
  );
}
