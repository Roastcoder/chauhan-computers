import { useState } from "react";
import { isToday } from "date-fns";
import { PhoneCall, Plus } from "lucide-react";
import { FormField } from "@/components/form-field";
import { DataTable } from "@/components/panel/DataTable";
import { EmptyState, FormSheet, PageHeader, Panel, QueryView, StatusBadge } from "@/components/panel/ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAction, useApi } from "@/hooks/use-panel";
import { api } from "@/integrations/supabase/client";
import { formatPhone } from "@/lib/format";
import type { Call, Lead, PanelUser } from "@/lib/types";

export default function AdminTelecallers() {
  const [adding, setAdding] = useState(false);
  const team = useApi<PanelUser[]>("users", "/users?role=telecaller");
  const leads = useApi<Lead[]>("leads", "/leads");
  const calls = useApi<Call[]>("calls", "/calls");
  const assigned = (id: string) => (leads.data || []).filter((l) => l.assigned_to === id);

  return (
    <>
      <PageHeader title="Telecallers" intro="Who calls your leads, and how it's going."><Button onClick={() => setAdding(true)}><Plus /> Add telecaller</Button></PageHeader>
      <Panel flush>
        <QueryView queries={[team, leads, calls]}>
          {team.data?.length ? (
            <DataTable label="Telecallers" rows={team.data} rowKey={(t) => t.id} columns={[
              { header: "Name", cell: (t) => t.full_name || "No name" },
              { header: "Contact", cell: (t) => <><span className="block break-all">{t.email}</span>{t.phone && <span className="block text-muted-foreground">{formatPhone(t.phone)}</span>}</> },
              { header: "Leads", right: true, cell: (t) => assigned(t.id).length },
              { header: "Converted", right: true, cell: (t) => { const mine = assigned(t.id); const won = mine.filter((l) => l.status === "converted").length; return <>{won}{mine.length > 0 && <span className="text-muted-foreground"> ({Math.round((won / mine.length) * 100)}%)</span>}</>; } },
              { header: "Calls today", right: true, cell: (t) => (calls.data || []).filter((c) => c.telecaller_id === t.id && isToday(new Date(c.created_at))).length },
              { header: "All calls", right: true, cell: (t) => (calls.data || []).filter((c) => c.telecaller_id === t.id).length },
              { header: "Status", cell: (t) => <StatusBadge status={t.is_active ? "active" : "inactive"} /> },
            ]} />
          ) : <EmptyState icon={PhoneCall} title="No telecallers yet" text="Add one, then assign leads to them on the Leads page." />}
        </QueryView>
      </Panel>
      {adding && <AddTelecaller onClose={() => setAdding(false)} />}
    </>
  );
}

function AddTelecaller({ onClose }: { onClose: () => void }) {
  const [form, setForm] = useState({ full_name: "", email: "", phone: "", password: "" });
  const [errors, setErrors] = useState<Partial<typeof form>>({});
  const save = useAction({ run: () => api.post("/users", { ...form, role: "telecaller" }), refresh: ["users"], success: "Telecaller added", onDone: onClose });
  const set = (key: keyof typeof form) => (e: { target: { value: string } }) => { setForm((f) => ({ ...f, [key]: e.target.value })); setErrors((x) => ({ ...x, [key]: undefined })); };
  const submit = () => {
    const next: typeof errors = {};
    if (!form.full_name.trim()) next.full_name = "Enter their name.";
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) next.email = "Enter a valid email address.";
    if (form.password.length < 8) next.password = "Use at least 8 characters.";
    setErrors(next);
    if (!Object.keys(next).length) save.mutate();
  };
  return (
    <FormSheet open onClose={onClose} title="Add a telecaller" text="They sign in with this email and password." pending={save.isPending} submitLabel="Add telecaller" onSubmit={submit}>
      <FormField label="Full name" error={errors.full_name}><Input autoComplete="off" value={form.full_name} onChange={set("full_name")} /></FormField>
      <FormField label="Email" error={errors.email}><Input type="email" autoComplete="off" value={form.email} onChange={set("email")} /></FormField>
      <FormField label="Phone" optional><Input type="tel" autoComplete="off" value={form.phone} onChange={set("phone")} /></FormField>
      <FormField label="Password" hint="At least 8 characters." error={errors.password}><Input type="password" autoComplete="new-password" value={form.password} onChange={set("password")} /></FormField>
    </FormSheet>
  );
}
