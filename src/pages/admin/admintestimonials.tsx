import { useState } from "react";
import { Star } from "lucide-react";
import { FormField } from "@/components/form-field";
import { SettingList } from "@/components/panel/SettingList";
import { FormSheet } from "@/components/panel/ui";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

interface Testimonial {
  id: string;
  name: string;
  role: string;
  text: string;
  rating: number;
  visible: boolean;
  source?: string;
}

function Stars({ value }: { value: number }) {
  return (
    <span className="flex" role="img" aria-label={`${value} out of 5`}>
      {[1, 2, 3, 4, 5].map((n) => <Star key={n} className={cn("h-4 w-4", n <= value ? "fill-ink text-ink" : "text-input")} aria-hidden="true" />)}
    </span>
  );
}

export default function AdminTestimonials() {
  return (
    <SettingList<Testimonial>
      settingKey="testimonials" title="Testimonials" noun="testimonial" icon={Star}
      intro="What customers have said, shown on the home page. Only add reviews a real customer gave you."
      blank={() => ({ id: crypto.randomUUID(), name: "", role: "", text: "", rating: 5, visible: true, source: "manual" })}
      name={(t) => t.name}
      row={(t) => (
        <>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1"><p className="font-semibold">{t.name}</p><Stars value={t.rating} /></div>
          {t.role && <p className="text-sm text-muted-foreground">{t.role}</p>}
          <p className="mt-1 max-w-[75ch] text-sm">{t.text}</p>
        </>
      )}
      form={(props) => <TestimonialForm key={props.item.id} {...props} />}
    />
  );
}

function TestimonialForm({ item, isNew, pending, onSave, onClose }: { item: Testimonial; isNew: boolean; pending: boolean; onSave: (t: Testimonial) => void; onClose: () => void }) {
  const [form, setForm] = useState(item);
  const [tried, setTried] = useState(false);
  return (
    <FormSheet open onClose={onClose} title={isNew ? "Add a testimonial" : "Edit testimonial"} pending={pending} onSubmit={() => { setTried(true); if (form.name.trim() && form.text.trim()) onSave(form); }}>
      <FormField label="Customer's name" error={tried && !form.name.trim() ? "Enter their name." : undefined}><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></FormField>
      <FormField label="Job or place" optional><Input value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} /></FormField>
      <FormField label="What they said" error={tried && !form.text.trim() ? "Enter what they said." : undefined}><Textarea rows={5} value={form.text} onChange={(e) => setForm({ ...form, text: e.target.value })} /></FormField>
      <fieldset>
        <legend className="mb-1.5 text-sm font-medium">Rating</legend>
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map((n) => (
            <label key={n} className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full hover:bg-accent has-[:focus-visible]:outline has-[:focus-visible]:outline-2">
              <input type="radio" name="rating" className="sr-only" checked={form.rating === n} onChange={() => setForm({ ...form, rating: n })} />
              <Star className={cn("h-6 w-6", n <= form.rating ? "fill-ink text-ink" : "text-input")} aria-hidden="true" />
              <span className="sr-only">{n} of 5</span>
            </label>
          ))}
        </div>
      </fieldset>
    </FormSheet>
  );
}
