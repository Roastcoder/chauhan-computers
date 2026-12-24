import { useState } from "react";
import { ExternalLink, Pencil } from "lucide-react";
import { FormField } from "@/components/form-field";
import { FormSheet, IconButton, PageHeader, Panel, QueryView } from "@/components/panel/ui";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { useApi, useSaveSetting, useSettings } from "@/hooks/use-panel";
import { accessorySubtypes, categories } from "@/lib/data";
import { plural } from "@/lib/format";
import type { ProductRow } from "@/lib/types";

interface Config {
  visible: boolean;
  customLabel: string;
  customSubtitle: string;
}
interface Category extends Config {
  slug: string;
}

const GROUPS = [
  { title: "Main categories", items: categories.map((c) => ({ slug: c.slug, label: c.name, subtitle: c.subtitle || "" })) },
  { title: "Accessories", items: accessorySubtypes.map((s) => ({ slug: s.value, label: s.label, subtitle: "Accessories" })) },
];

export default function AdminCategories() {
  const { query, get } = useSettings();
  const products = useApi<ProductRow[]>("products", "/products/all");
  const [editing, setEditing] = useState<Category | null>(null);
  const save = useSaveSetting<Record<string, Config>>("categories_config", "Category saved", () => setEditing(null));
  const config = get<Record<string, Partial<Config>>>("categories_config", {});

  const groups = GROUPS.map((g) => ({
    title: g.title,
    items: g.items.map((c): Category => ({
      slug: c.slug, visible: config[c.slug]?.visible !== false,
      customLabel: config[c.slug]?.customLabel || c.label, customSubtitle: config[c.slug]?.customSubtitle || c.subtitle,
    })),
  }));
  const put = (changed: Category) => save.mutate(Object.fromEntries(
    groups.flatMap((g) => g.items).map((c) => (c.slug === changed.slug ? changed : c)).map(({ slug, ...rest }) => [slug, rest]),
  ));

  return (
    <>
      <PageHeader title="Categories" intro="How products are grouped. Names and visibility you change here are saved, but the shop doesn't read them yet: the server has to share this setting first." />
      <QueryView queries={[query]}>
        <div className="space-y-4 lg:space-y-6">
          {groups.map((group) => (
            <Panel key={group.title} title={group.title} flush>
              <ul className="divide-y">
                {group.items.map((c) => (
                  <li key={c.slug} className="flex items-center gap-3 px-5 py-3">
                    <div className={`min-w-0 flex-1 ${c.visible ? "" : "opacity-55"}`}>
                      <p className="font-semibold">{c.customLabel}</p>
                      <p className="text-sm text-muted-foreground">
                        {products.data ? plural(products.data.filter((p) => p.category === c.slug).length, "product") : c.customSubtitle}
                      </p>
                    </div>
                    <Switch checked={c.visible} disabled={save.isPending} aria-label={`Show ${c.customLabel}`} onCheckedChange={(visible) => put({ ...c, visible })} />
                    <div className="flex">
                      <a href={`/category/${c.slug}`} target="_blank" rel="noopener noreferrer" aria-label={`View ${c.customLabel} on the shop`} title="View on the shop" className="flex h-11 w-11 items-center justify-center rounded-full text-muted-foreground hover:bg-accent hover:text-foreground lg:h-9 lg:w-9"><ExternalLink className="h-[18px] w-[18px]" strokeWidth={1.75} /></a>
                      <IconButton icon={Pencil} label={`Edit ${c.customLabel}`} onClick={() => setEditing(c)} />
                    </div>
                  </li>
                ))}
              </ul>
            </Panel>
          ))}
        </div>
      </QueryView>
      {editing && (
        <FormSheet open onClose={() => setEditing(null)} title="Edit category" text={`/category/${editing.slug}`} pending={save.isPending} onSubmit={() => editing.customLabel.trim() && put(editing)}>
          <FormField label="Name" error={editing.customLabel.trim() ? undefined : "Enter a name."}><Input value={editing.customLabel} onChange={(e) => setEditing({ ...editing, customLabel: e.target.value })} /></FormField>
          <FormField label="Short description" optional><Input value={editing.customSubtitle} onChange={(e) => setEditing({ ...editing, customSubtitle: e.target.value })} /></FormField>
        </FormSheet>
      )}
    </>
  );
}
