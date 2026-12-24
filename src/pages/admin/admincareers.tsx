import { useState } from "react";
import { Briefcase } from "lucide-react";
import { FormField } from "@/components/form-field";
import { SettingList } from "@/components/panel/SettingList";
import { FormSheet, SelectField } from "@/components/panel/ui";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { fallbackOpenings, type Job } from "@/lib/jobs";

type Opening = Job & { id: string; visible: boolean };
const DEFAULTS: Opening[] = fallbackOpenings.map((job, i) => ({ ...job, id: `job-${i}`, visible: true }));

export default function AdminCareers() {
  return (
    <SettingList<Opening>
      settingKey="careers_config" title="Careers" noun="job" icon={Briefcase} defaults={DEFAULTS}
      intro="Job openings on the careers page. Hide a job once it's filled."
      blank={() => ({ id: crypto.randomUUID(), title: "", location: "", type: "Full-time", description: "", visible: true })}
      name={(j) => j.title}
      row={(j) => (
        <>
          <p className="font-semibold">{j.title}</p>
          <p className="text-sm text-muted-foreground">{[j.type, j.location].filter(Boolean).join(", ")}</p>
          <p className="mt-1 max-w-[75ch] text-sm">{j.description}</p>
        </>
      )}
      form={(props) => <JobForm key={props.item.id} {...props} />}
    />
  );
}

function JobForm({ item, isNew, pending, onSave, onClose }: { item: Opening; isNew: boolean; pending: boolean; onSave: (j: Opening) => void; onClose: () => void }) {
  const [form, setForm] = useState(item);
  const [tried, setTried] = useState(false);
  const set = (key: keyof Job) => (e: { target: { value: string } }) => setForm((f) => ({ ...f, [key]: e.target.value }));
  return (
    <FormSheet open onClose={onClose} title={isNew ? "Add a job" : "Edit job"} pending={pending} onSubmit={() => { setTried(true); if (form.title.trim() && form.description.trim()) onSave(form); }}>
      <FormField label="Job title" error={tried && !form.title.trim() ? "Enter a job title." : undefined}><Input value={form.title} onChange={set("title")} /></FormField>
      <div className="grid gap-5 sm:grid-cols-2">
        <FormField label="Where"><Input value={form.location} onChange={set("location")} /></FormField>
        <FormField label="Type"><SelectField value={form.type} onChange={set("type")}>{["Full-time", "Part-time", "Contract", "Internship"].map((t) => <option key={t}>{t}</option>)}</SelectField></FormField>
      </div>
      <FormField label="What the job is" error={tried && !form.description.trim() ? "Describe the job." : undefined}><Textarea rows={5} value={form.description} onChange={set("description")} /></FormField>
    </FormSheet>
  );
}
