import { useState } from "react";
import { Pencil, Plus, Share2, Trash2 } from "lucide-react";
import { FormField } from "@/components/form-field";
import { SocialIcon } from "@/components/icons";
import { Confirm, EmptyState, FormSheet, IconButton, PageHeader, Panel, QueryView, SelectField } from "@/components/panel/ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { useAction, useApi } from "@/hooks/use-panel";
import { api } from "@/integrations/supabase/client";

interface SocialLink {
  id: string;
  platform: string;
  url: string;
  icon_name: string;
  is_active: boolean;
}

const PLATFORMS = [["Instagram", "instagram"], ["Facebook", "facebook"], ["YouTube", "youtube"], ["X (Twitter)", "twitter"], ["LinkedIn", "linkedin"], ["WhatsApp", "whatsapp"]];
const REFRESH = ["social-links", "social-media-links"];

export default function AdminSocialMedia() {
  const [editing, setEditing] = useState<SocialLink | "new" | null>(null);
  const query = useApi<SocialLink[]>("social-links", "/social-links");
  const toggle = useAction<SocialLink>({ run: (l) => api.put(`/social-links/${l.id}`, { is_active: !l.is_active }), refresh: REFRESH, success: (l) => `${l.platform} ${l.is_active ? "hidden" : "shown"}` });
  const remove = useAction<string>({ run: (id) => api.delete(`/social-links/${id}`), refresh: REFRESH, success: "Link deleted" });

  return (
    <>
      <PageHeader title="Social links" intro="Icons at the bottom of every page on the shop."><Button onClick={() => setEditing("new")}><Plus /> Add link</Button></PageHeader>
      <Panel flush>
        <QueryView queries={[query]}>
          {query.data?.length ? (
            <ul className="divide-y">
              {query.data.map((l) => (
                <li key={l.id} className="flex items-center gap-3 px-4 py-3 sm:gap-4 sm:px-5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-ink text-white"><SocialIcon name={l.icon_name || l.platform.toLowerCase()} /></span>
                  <div className={`min-w-0 flex-1 ${l.is_active ? "" : "opacity-55"}`}>
                    <p className="font-semibold">{l.platform}</p>
                    <a href={l.url} target="_blank" rel="noopener noreferrer" className="block truncate text-sm text-muted-foreground underline-offset-4 hover:underline">{l.url}</a>
                  </div>
                  <Switch checked={l.is_active} disabled={toggle.isPending} aria-label={`Show ${l.platform}`} onCheckedChange={() => toggle.mutate(l)} />
                  <div className="flex">
                    <IconButton icon={Pencil} label={`Edit ${l.platform}`} onClick={() => setEditing(l)} />
                    <Confirm title={`Delete the ${l.platform} link?`} text="You can add it again later." onConfirm={() => remove.mutate(l.id)}><IconButton icon={Trash2} label={`Delete ${l.platform}`} danger /></Confirm>
                  </div>
                </li>
              ))}
            </ul>
          ) : <EmptyState icon={Share2} title="No links yet" text="Add your Instagram or Facebook page so shoppers can find it." />}
        </QueryView>
      </Panel>
      {editing && <LinkForm key={editing === "new" ? "new" : editing.id} link={editing === "new" ? null : editing} order={(query.data?.length || 0) + 1} onClose={() => setEditing(null)} />}
    </>
  );
}

function LinkForm({ link, order, onClose }: { link: SocialLink | null; order: number; onClose: () => void }) {
  const [platform, setPlatform] = useState(PLATFORMS[0][0]);
  const [url, setUrl] = useState(link?.url || "");
  const [tried, setTried] = useState(false);
  const valid = /^https?:\/\/\S+\.\S+/.test(url.trim());
  const save = useAction({
    run: () => link ? api.put(`/social-links/${link.id}`, { url: url.trim() })
      : api.post("/social-links", { platform, url: url.trim(), icon_name: PLATFORMS.find(([name]) => name === platform)?.[1], display_order: order }),
    refresh: REFRESH, success: "Link saved", onDone: onClose,
  });
  return (
    <FormSheet open onClose={onClose} title={link ? `Edit ${link.platform}` : "Add a social link"} pending={save.isPending} onSubmit={() => { setTried(true); if (valid) save.mutate(); }}>
      {!link && <FormField label="Where"><SelectField value={platform} onChange={(e) => setPlatform(e.target.value)}>{PLATFORMS.map(([name]) => <option key={name}>{name}</option>)}</SelectField></FormField>}
      <FormField label="Link" hint="Copy it from the address bar on your page." error={tried && !valid ? "Enter a full link that starts with https://" : undefined}><Input type="url" value={url} onChange={(e) => setUrl(e.target.value)} /></FormField>
    </FormSheet>
  );
}
