import { useState } from "react";
import { format, isPast, isToday } from "date-fns";
import { Phone } from "lucide-react";
import { WhatsAppIcon } from "@/components/icons";
import { FormField } from "@/components/form-field";
import { FormSheet, SelectField, statusLabel } from "@/components/panel/ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useAction } from "@/hooks/use-panel";
import { api } from "@/integrations/supabase/client";
import { formatDate, formatPhone, telHref, whatsappHref } from "@/lib/format";
import { CALL_OUTCOMES, isOpenLead, LEAD_STATUSES, type Lead } from "@/lib/types";

/** Where a lead's follow-up stands today, or null when there is nothing to do. */
export function followUpState(lead: Lead): "overdue" | "today" | "upcoming" | null {
  if (!lead.follow_up_at || !isOpenLead(lead)) return null;
  const date = new Date(lead.follow_up_at);
  if (isToday(date)) return "today";
  return isPast(date) ? "overdue" : "upcoming";
}

export function FollowUp({ lead }: { lead: Lead }) {
  const state = followUpState(lead);
  if (!state) return <span className="text-muted-foreground">None</span>;
  const text = formatDate(lead.follow_up_at, state === "today" ? "'Today,' h:mm a" : "d MMM, h:mm a");
  return <span className={state === "overdue" ? "font-medium text-danger" : state === "today" ? "font-semibold" : ""}>{text}{state === "overdue" && " (overdue)"}</span>;
}

export function LogCall({ lead, onClose }: { lead: Lead | null; onClose: () => void }) {
  return lead ? <LogCallForm key={lead.id} lead={lead} onClose={onClose} /> : null;
}

function LogCallForm({ lead, onClose }: { lead: Lead; onClose: () => void }) {
  const upcoming = lead.follow_up_at && !isPast(new Date(lead.follow_up_at)) ? format(new Date(lead.follow_up_at), "yyyy-MM-dd'T'HH:mm") : "";
  const [form, setForm] = useState({ outcome: "answered", remarks: "", followUp: upcoming, status: lead.status === "new" ? "contacted" : lead.status });
  const set = (key: keyof typeof form) => (e: { target: { value: string } }) => setForm((f) => ({ ...f, [key]: e.target.value }));
  const save = useAction({
    run: async () => {
      const follow_up_at = form.followUp ? new Date(form.followUp).toISOString() : null;
      const remarks = form.remarks.trim();
      await api.post("/calls", { lead_id: lead.id, outcome: form.outcome, remarks, follow_up_at });
      if (remarks) await api.post("/remarks", { lead_id: lead.id, remark: remarks, remark_type: "call" });
      await api.put(`/leads/${lead.id}`, { status: form.status, follow_up_at });
    },
    refresh: ["leads", "calls"],
    success: "Call saved",
    onDone: onClose,
  });

  return (
    <FormSheet open onClose={onClose} title={lead.name} text={[formatPhone(lead.phone), lead.product_interest].filter(Boolean).join(", ")}
      onSubmit={() => save.mutate()} pending={save.isPending} submitLabel="Save call">
      <div className="grid grid-cols-2 gap-2">
        <Button asChild size="lg"><a href={telHref(lead.phone)}><Phone /> Call</a></Button>
        <Button asChild size="lg" variant="whatsapp"><a href={whatsappHref(lead.phone, `Hello ${lead.name}, this is Chauhan Computers.`)} target="_blank" rel="noopener noreferrer"><WhatsAppIcon className="h-4 w-4" /> WhatsApp</a></Button>
      </div>
      {lead.notes && <p className="rounded-md bg-canvas p-3 text-sm">{lead.notes}</p>}
      <FormField label="What happened?"><SelectField value={form.outcome} onChange={set("outcome")}>{CALL_OUTCOMES.map((o) => <option key={o} value={o}>{statusLabel(o)}</option>)}</SelectField></FormField>
      <FormField label="Notes" optional><Textarea rows={4} value={form.remarks} onChange={set("remarks")} /></FormField>
      <FormField label="Call again on" optional hint="Leave empty to take this lead off your follow-ups."><Input type="datetime-local" value={form.followUp} onChange={set("followUp")} /></FormField>
      <FormField label="Lead status"><SelectField value={form.status} onChange={set("status")}>{LEAD_STATUSES.map((s) => <option key={s} value={s}>{statusLabel(s)}</option>)}</SelectField></FormField>
    </FormSheet>
  );
}
