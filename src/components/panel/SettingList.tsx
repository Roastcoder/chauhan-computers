import { useState, type ReactNode } from "react";
import { ArrowDown, ArrowUp, Pencil, Plus, Trash2, type LucideIcon } from "lucide-react";
import { Confirm, EmptyState, IconButton, PageHeader, Panel, QueryView } from "@/components/panel/ui";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { useSaveSetting, useSettings } from "@/hooks/use-panel";
import { cn } from "@/lib/utils";

interface Item {
  id: string;
  visible: boolean;
}

interface Props<T extends Item> {
  settingKey: string;
  title: string;
  intro: string;
  /** "service", "job": used in buttons and messages. */
  noun: string;
  icon: LucideIcon;
  /** What the website shows until something is saved. */
  defaults?: T[];
  blank: () => T;
  name: (item: T) => string;
  row: (item: T) => ReactNode;
  form: (props: { item: T; isNew: boolean; pending: boolean; onSave: (item: T) => void; onClose: () => void }) => ReactNode;
  notice?: ReactNode;
}

/** A list kept as one JSON setting: add, edit, reorder, hide, delete. Every change saves the whole list. */
export function SettingList<T extends Item>({ settingKey, title, intro, noun, icon, defaults = [], blank, name, row, form, notice }: Props<T>) {
  const { query, get } = useSettings();
  const [editing, setEditing] = useState<{ item: T; isNew: boolean } | null>(null);
  const close = () => setEditing(null);
  const save = useSaveSetting<T[]>(settingKey, "Saved to the website", close);

  const stored = get<T[]>(settingKey, []);
  const usingDefaults = !Array.isArray(stored) || !stored.length;
  // Rows saved by older versions may have no id.
  const items = (usingDefaults ? defaults : stored).map((item, i) => (item.id ? item : { ...item, id: `${settingKey}-${i}` }));

  const move = (index: number, by: number) => {
    const next = [...items];
    [next[index], next[index + by]] = [next[index + by], next[index]];
    save.mutate(next);
  };
  const put = (item: T) => save.mutate(editing?.isNew ? [...items, item] : items.map((i) => (i.id === item.id ? item : i)));

  return (
    <>
      <PageHeader title={title} intro={intro}>
        <Button disabled={!query.isSuccess} onClick={() => setEditing({ item: blank(), isNew: true })}><Plus /> Add {noun}</Button>
      </PageHeader>
      {notice}
      <Panel flush>
        <QueryView queries={[query]}>
          {usingDefaults && defaults.length > 0 && <p className="border-b bg-canvas px-5 py-3 text-sm">These are the built-in ones the website shows until you change something here.</p>}
          {items.length ? (
            <ul className="divide-y">
              {items.map((item, i) => (
                <li key={item.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-4 sm:flex-nowrap sm:px-5">
                  <div className={cn("min-w-0 flex-1 basis-full sm:basis-auto", !item.visible && "opacity-55")}>{row(item)}</div>
                  <div className="ml-auto flex shrink-0 items-center">
                    <label className="mr-2 flex min-h-11 items-center gap-2 text-sm text-muted-foreground">
                      <Switch checked={item.visible} disabled={save.isPending} aria-label={`Show ${name(item)} on the website`} onCheckedChange={(visible) => save.mutate(items.map((x) => (x.id === item.id ? { ...x, visible } : x)))} />
                      <span className="w-12" aria-hidden="true">{item.visible ? "Shown" : "Hidden"}</span>
                    </label>
                    <IconButton icon={ArrowUp} label={`Move ${name(item)} up`} disabled={i === 0 || save.isPending} onClick={() => move(i, -1)} />
                    <IconButton icon={ArrowDown} label={`Move ${name(item)} down`} disabled={i === items.length - 1 || save.isPending} onClick={() => move(i, 1)} />
                    <IconButton icon={Pencil} label={`Edit ${name(item)}`} onClick={() => setEditing({ item, isNew: false })} />
                    <Confirm title={`Delete ${name(item)}?`} onConfirm={() => save.mutate(items.filter((x) => x.id !== item.id))}
                      text={items.length === 1 && defaults.length ? `This is the last one, so the website would go back to its built-in list. To show none, hide it instead.` : "This can't be undone. To take it off the website for now, hide it instead."}>
                      <IconButton icon={Trash2} label={`Delete ${name(item)}`} danger disabled={save.isPending} />
                    </Confirm>
                  </div>
                </li>
              ))}
            </ul>
          ) : <EmptyState icon={icon} title={`No ${title.toLowerCase()} yet`} text="Nothing shows on the website until you add one." />}
        </QueryView>
      </Panel>
      {editing && form({ ...editing, pending: save.isPending, onSave: put, onClose: close })}
    </>
  );
}
