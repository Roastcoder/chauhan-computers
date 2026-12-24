import { useState } from "react";
import { Plus, Trash2, Upload, Users } from "lucide-react";
import { WhatsAppIcon } from "@/components/icons";
import { FormField } from "@/components/form-field";
import { DataTable } from "@/components/panel/DataTable";
import { FollowUp } from "@/components/panel/LogCall";
import { Confirm, EmptyState, Facts, FormSheet, IconButton, PageHeader, Panel, QueryView, SearchInput, SelectField, SideSheet, StatusBadge, statusLabel, Toolbar } from "@/components/panel/ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useAction, useApi } from "@/hooks/use-panel";
import { api } from "@/integrations/supabase/client";
import { leadsFromCsv } from "@/lib/csv";
import { formatDate, formatPhone, plural, telHref, whatsappHref } from "@/lib/format";
import { LEAD_SOURCES, LEAD_STATUSES, type Call, type Lead, type PanelUser, type Remark } from "@/lib/types";

const statusOptions = LEAD_STATUSES.map((s) => <option key={s} value={s}>{statusLabel(s)}</option>);

export default function AdminLeads() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [source, setSource] = useState("");
  const [owner, setOwner] = useState("");
  const [sheet, setSheet] = useState<"add" | "import" | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);
  const query = useApi<Lead[]>("leads", "/leads");
  const team = useApi<PanelUser[]>("users", "/users?role=telecaller");
  const leads = query.data || [];
  const telecallers = team.data || [];
  const update = useAction<{ id: string; changes: Partial<Lead> }>({ run: ({ id, changes }) => api.put(`/leads/${id}`, changes), refresh: ["leads"], success: "Lead updated" });
  const remove = useAction<string>({ run: (id) => api.delete(`/leads/${id}`), refresh: ["leads"], success: "Lead deleted" });

  const term = search.trim().toLowerCase();
  const rows = leads.filter((l) =>
    (!status || l.status === status) && (!source || l.source === source) &&
    (!owner || (owner === "none" ? !l.assigned_to : l.assigned_to === owner)) &&
    (!term || [l.name, l.phone, l.email, l.product_interest].some((v) => v?.toLowerCase().includes(term))));
  const open = leads.find((l) => l.id === openId) || null;
  const teamOptions = telecallers.map((t) => <option key={t.id} value={t.id}>{t.full_name || t.email}</option>);

  return (
    <>
      <PageHeader title="Leads" intro={query.data ? `${plural(leads.length, "lead")}, ${leads.filter((l) => !l.assigned_to).length} not assigned to anyone.` : undefined}>
        <Button variant="outline" onClick={() => setSheet("import")}><Upload /> Import CSV</Button>
        <Button onClick={() => setSheet("add")}><Plus /> Add lead</Button>
      </PageHeader>
      <Toolbar>
        <SearchInput value={search} onChange={setSearch} label="Search name, phone, email or product" />
        <SelectField aria-label="Status" wrapClassName="flex-1 basis-36 lg:flex-none" value={status} onChange={(e) => setStatus(e.target.value)}><option value="">All statuses</option>{statusOptions}</SelectField>
        <SelectField aria-label="Source" wrapClassName="flex-1 basis-36 lg:flex-none" value={source} onChange={(e) => setSource(e.target.value)}>
          <option value="">All sources</option>{LEAD_SOURCES.map((s) => <option key={s} value={s}>{statusLabel(s)}</option>)}
        </SelectField>
        <SelectField aria-label="Assigned to" wrapClassName="flex-1 basis-36 lg:flex-none" value={owner} onChange={(e) => setOwner(e.target.value)}><option value="">Anyone</option><option value="none">Not assigned</option>{teamOptions}</SelectField>
      </Toolbar>
      <Panel flush>
        <QueryView queries={[query]} rows={6}>
          {rows.length ? (
            <DataTable label="Leads" rows={rows} rowKey={(l) => l.id} onOpen={(l) => setOpenId(l.id)} columns={[
              { header: "Name", cell: (l) => l.name },
              { header: "Phone", cell: (l) => <a href={telHref(l.phone)} className="whitespace-nowrap tabular-nums underline-offset-4 hover:underline">{formatPhone(l.phone)}</a> },
              { header: "Interested in", cell: (l) => l.product_interest || <span className="text-muted-foreground">Not given</span> },
              { header: "From", cell: (l) => <span className="whitespace-nowrap">{statusLabel(l.source)}</span> },
              { header: "Status", cell: (l) => <SelectField aria-label={`Status of ${l.name}`} wrapClassName="w-40" value={l.status} onChange={(e) => update.mutate({ id: l.id, changes: { status: e.target.value } })}>{statusOptions}</SelectField> },
              { header: "Assigned to", cell: (l) => <SelectField aria-label={`Who handles ${l.name}`} wrapClassName="w-40" value={l.assigned_to || ""} onChange={(e) => update.mutate({ id: l.id, changes: { assigned_to: e.target.value || null } })}><option value="">Not assigned</option>{teamOptions}</SelectField> },
              { header: "Added", cell: (l) => <span className="whitespace-nowrap">{formatDate(l.created_at, "d MMM")}</span> },
            ]} actions={(l) => (
              <Confirm title={`Delete ${l.name}?`} text="The lead goes for good. This can't be undone." onConfirm={() => remove.mutate(l.id)}>
                <IconButton icon={Trash2} label={`Delete ${l.name}`} danger />
              </Confirm>
            )} />
          ) : <EmptyState icon={Users} title={leads.length ? "No leads match" : "No leads yet"} text={leads.length ? "Try another search or filter." : "Add one by hand or import a CSV file."} />}
        </QueryView>
      </Panel>
      {sheet === "add" && <AddLead onClose={() => setSheet(null)} />}
      {sheet === "import" && <ImportLeads onClose={() => setSheet(null)} />}
      <LeadDetails lead={open} owner={telecallers.find((t) => t.id === open?.assigned_to)?.full_name} onClose={() => setOpenId(null)} />
    </>
  );
}

function AddLead({ onClose }: { onClose: () => void }) {
  const [form, setForm] = useState({ name: "", phone: "", email: "", product_interest: "", source: "manual", notes: "" });
  const [tried, setTried] = useState(false);
  const save = useAction({ run: () => api.post("/leads", form), refresh: ["leads"], success: "Lead added", onDone: onClose });
  const set = (key: keyof typeof form) => (e: { target: { value: string } }) => setForm((f) => ({ ...f, [key]: e.target.value }));
  return (
    <FormSheet open onClose={onClose} title="Add a lead" pending={save.isPending} submitLabel="Add lead" onSubmit={() => { setTried(true); if (form.name.trim() && form.phone.trim()) save.mutate(); }}>
      <FormField label="Name" error={tried && !form.name.trim() ? "Enter a name." : undefined}><Input value={form.name} onChange={set("name")} /></FormField>
      <FormField label="Phone" error={tried && !form.phone.trim() ? "Enter a phone number." : undefined}><Input type="tel" value={form.phone} onChange={set("phone")} /></FormField>
      <FormField label="Email" optional><Input type="email" value={form.email} onChange={set("email")} /></FormField>
      <FormField label="Interested in" optional><Input value={form.product_interest} onChange={set("product_interest")} /></FormField>
      <FormField label="Where they came from"><SelectField value={form.source} onChange={set("source")}>{LEAD_SOURCES.map((s) => <option key={s} value={s}>{statusLabel(s)}</option>)}</SelectField></FormField>
      <FormField label="Notes" optional hint="The telecaller sees this when they call."><Textarea rows={3} value={form.notes} onChange={set("notes")} /></FormField>
    </FormSheet>
  );
}

function ImportLeads({ onClose }: { onClose: () => void }) {
  const [result, setResult] = useState<ReturnType<typeof leadsFromCsv> | null>(null);
  const leads = result?.leads || [];
  const save = useAction({ run: () => api.post("/leads/bulk", { leads }), refresh: ["leads"], success: `${plural(leads.length, "lead")} imported`, onDone: onClose });
  const problem = result && (result.missing.length ? `The file has no ${result.missing.join(" or ")} column. Check the headings in its first row.` : !leads.length ? "No row has both a name and a phone number." : undefined);
  return (
    <FormSheet open onClose={onClose} title="Import leads" text="The first row should hold headings: name, phone, email, product." pending={save.isPending}
      submitLabel={leads.length ? `Import ${plural(leads.length, "lead")}` : "Import"} onSubmit={() => leads.length && save.mutate()}>
      <FormField label="CSV file" error={problem || undefined}>
        <Input type="file" accept=".csv,text/csv" onChange={async (e) => { const file = e.target.files?.[0]; setResult(file ? leadsFromCsv(await file.text()) : null); }} />
      </FormField>
      {leads.length > 0 && (
        <div>
          <p className="mb-2 text-sm">{plural(leads.length, "lead")} ready{result!.skipped > 0 && `. ${plural(result!.skipped, "row")} without a name or phone will be left out`}.</p>
          <table className="w-full text-sm">
            <thead><tr className="border-b text-left text-muted-foreground"><th className="py-2 font-medium">Name</th><th className="py-2 font-medium">Phone</th><th className="py-2 font-medium">Product</th></tr></thead>
            <tbody className="divide-y">{leads.slice(0, 8).map((l, i) => <tr key={i}><td className="py-2">{l.name}</td><td className="py-2 tabular-nums">{l.phone}</td><td className="py-2">{l.product_interest}</td></tr>)}</tbody>
          </table>
          {leads.length > 8 && <p className="mt-2 text-sm text-muted-foreground">And {leads.length - 8} more.</p>}
        </div>
      )}
    </FormSheet>
  );
}

function LeadDetails({ lead, owner, onClose }: { lead: Lead | null; owner?: string | null; onClose: () => void }) {
  const calls = useApi<Call[]>("calls", `/calls?lead_id=${lead?.id}`, !!lead);
  const remarks = useApi<Remark[]>("remarks", `/remarks?lead_id=${lead?.id}`, !!lead);
  if (!lead) return null;
  // A note saved with a call is stored twice, as the call's remark and as a remark of its own.
  const calledNotes = new Set(calls.data?.map((c) => c.remarks));
  const entries = [
    ...(calls.data || []).map((c) => ({ id: c.id, at: c.created_at, badge: c.outcome, text: c.remarks })),
    ...(remarks.data || []).filter((r) => !calledNotes.has(r.remark)).map((r) => ({ id: r.id, at: r.created_at, badge: "", text: r.remark })),
  ].sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime());
  return (
    <SideSheet open onClose={onClose} title={lead.name} text={`Added ${formatDate(lead.created_at)}`}>
      <div className="space-y-7">
        <div className="flex flex-wrap gap-2">
          <Button asChild><a href={telHref(lead.phone)}>Call {formatPhone(lead.phone)}</a></Button>
          <Button asChild variant="whatsapp"><a href={whatsappHref(lead.phone)} target="_blank" rel="noopener noreferrer"><WhatsAppIcon className="h-4 w-4" /> WhatsApp</a></Button>
        </div>
        <Facts items={[
          ["Status", <StatusBadge status={lead.status} />], ["Assigned to", owner || "Nobody yet"], ["Email", lead.email],
          ["From", statusLabel(lead.source)], ["Interested in", lead.product_interest], ["Follow-up", <FollowUp lead={lead} />], ["Notes", lead.notes],
        ]} />
        <div>
          <h3 className="mb-1 font-semibold">Calls and notes</h3>
          <QueryView queries={[calls, remarks]} rows={2}>
            {entries.length ? (
              <ul className="divide-y">
                {entries.map((entry) => (
                  <li key={entry.id} className="py-3 text-sm">
                    <div className="flex items-center justify-between gap-3">
                      {entry.badge ? <StatusBadge status={entry.badge} /> : <span className="font-medium">Note</span>}
                      <span className="text-muted-foreground">{formatDate(entry.at, "d MMM, h:mm a")}</span>
                    </div>
                    {entry.text && <p className="mt-1.5">{entry.text}</p>}
                  </li>
                ))}
              </ul>
            ) : <p className="py-2 text-sm text-muted-foreground">Nobody has called yet.</p>}
          </QueryView>
        </div>
      </div>
    </SideSheet>
  );
}
