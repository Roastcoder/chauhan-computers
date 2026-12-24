import { useState, type FormEvent, type ReactNode } from "react";
import { Panel, SaveButton } from "@/components/panel/ui";
import { useSaveSetting } from "@/hooks/use-panel";

interface Props<T> {
  settingKey: string;
  title: string;
  intro?: ReactNode;
  initial: T;
  children: (value: T, set: (changes: Partial<T>) => void) => ReactNode;
}

/** One card that edits one saved setting. Mount it only once settings have loaded. */
export function SettingForm<T extends object>({ settingKey, title, intro, initial, children }: Props<T>) {
  const [value, setValue] = useState(initial);
  const [saved, setSaved] = useState(initial);
  const save = useSaveSetting<T>(settingKey, `${title} saved`, () => setSaved(value));
  const changed = JSON.stringify(value) !== JSON.stringify(saved);
  const submit = (e: FormEvent) => { e.preventDefault(); save.mutate(value); };
  return (
    <Panel title={title} intro={intro}>
      <form onSubmit={submit} className="space-y-5">
        {children(value, (changes) => setValue((v) => ({ ...v, ...changes })))}
        <div className="flex items-center gap-3">
          <SaveButton pending={save.isPending} disabled={!changed || save.isPending} />
          {changed && <span className="text-sm text-muted-foreground">You have changes that aren't saved.</span>}
        </div>
      </form>
    </Panel>
  );
}
