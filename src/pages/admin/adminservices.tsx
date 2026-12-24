import { useState } from "react";
import { Wrench } from "lucide-react";
import { FormField } from "@/components/form-field";
import { ImageField } from "@/components/panel/ImageField";
import { SettingList } from "@/components/panel/SettingList";
import { FormSheet } from "@/components/panel/ui";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { serviceImage } from "@/hooks/use-services";
import { services } from "@/lib/data";

interface Service {
  id: string;
  name: string;
  description: string;
  image_url: string;
  icon?: string;
  visible: boolean;
}

const DEFAULTS: Service[] = services.map((s) => ({ id: s.id, name: s.name, description: s.description, image_url: "", icon: s.icon, visible: true }));

export default function AdminServices() {
  return (
    <SettingList<Service>
      settingKey="services_config" title="Services" noun="service" icon={Wrench} defaults={DEFAULTS}
      intro="Shown on the home page and the repairs page, in this order."
      blank={() => ({ id: crypto.randomUUID(), name: "", description: "", image_url: "", visible: true })}
      name={(s) => s.name}
      row={(s) => (
        <div className="flex items-center gap-4">
          <img src={serviceImage(s.id, s.image_url)} alt="" className="h-14 w-20 shrink-0 rounded-md object-cover" />
          <div className="min-w-0"><p className="font-semibold">{s.name}</p><p className="line-clamp-2 max-w-[70ch] text-sm text-muted-foreground">{s.description}</p></div>
        </div>
      )}
      form={(props) => <ServiceForm key={props.item.id} {...props} />}
    />
  );
}

function ServiceForm({ item, isNew, pending, onSave, onClose }: { item: Service; isNew: boolean; pending: boolean; onSave: (s: Service) => void; onClose: () => void }) {
  const [form, setForm] = useState(item);
  const [tried, setTried] = useState(false);
  return (
    <FormSheet open onClose={onClose} title={isNew ? "Add a service" : "Edit service"} pending={pending} onSubmit={() => { setTried(true); if (form.name.trim()) onSave(form); }}>
      <FormField label="Name" error={tried && !form.name.trim() ? "Enter a name." : undefined}><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></FormField>
      <FormField label="Description"><Textarea rows={4} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></FormField>
      <ImageField label="Photo" value={form.image_url} onChange={(image_url) => setForm((f) => ({ ...f, image_url }))} hint="Left empty, the website uses a built-in photo." />
    </FormSheet>
  );
}
