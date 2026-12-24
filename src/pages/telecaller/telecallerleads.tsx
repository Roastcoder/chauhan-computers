import { useState } from "react";
import { Phone, Users } from "lucide-react";
import { DataTable } from "@/components/panel/DataTable";
import { Greeting } from "@/components/panel/Greeting";
import { FollowUp, followUpState, LogCall } from "@/components/panel/LogCall";
import { EmptyState, FilterPills, Panel, QueryView, SearchInput, StatusBadge, Toolbar } from "@/components/panel/ui";
import { Button } from "@/components/ui/button";
import { useApi } from "@/hooks/use-panel";
import { formatPhone, plural } from "@/lib/format";
import { isOpenLead, type Lead } from "@/lib/types";

const isDue = (l: Lead) => ["overdue", "today"].includes(followUpState(l) || "");
const FILTERS: { value: string; label: string; match: (l: Lead) => boolean }[] = [
  { value: "all", label: "All", match: () => true },
  { value: "new", label: "New", match: (l) => l.status === "new" },
  { value: "due", label: "Due now", match: isDue },
  { value: "open", label: "In progress", match: (l) => l.status !== "new" && isOpenLead(l) },
  { value: "converted", label: "Converted", match: (l) => l.status === "converted" },
];

export default function TelecallerLeads() {
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [calling, setCalling] = useState<Lead | null>(null);
  const query = useApi<Lead[]>("leads", "/leads");
  const leads = query.data || [];
  const term = search.trim().toLowerCase();
  const found = leads.filter((l) => !term || [l.name, l.phone, l.product_interest].some((v) => v?.toLowerCase().includes(term)));
  const rows = found.filter(FILTERS.find((f) => f.value === filter)!.match);

  return (
    <>
      <Greeting intro={query.data ? `${plural(leads.filter((l) => l.status === "new").length, "new lead")} and ${plural(leads.filter(isDue).length, "follow-up")} due.` : undefined} />
      <Toolbar>
        <SearchInput value={search} onChange={setSearch} label="Search name, phone or product" />
        <FilterPills label="Filter leads" value={filter} onChange={setFilter} options={FILTERS.map((f) => ({ value: f.value, label: f.label, count: query.data ? found.filter(f.match).length : undefined }))} />
      </Toolbar>
      <Panel flush>
        <QueryView queries={[query]} rows={6}>
          {rows.length ? (
            <DataTable label="Your leads" rows={rows} rowKey={(l) => l.id} onOpen={setCalling} columns={[
              { header: "Name", cell: (l) => l.name },
              { header: "Phone", cell: (l) => <span className="whitespace-nowrap tabular-nums">{formatPhone(l.phone)}</span> },
              { header: "Interested in", cell: (l) => l.product_interest || <span className="text-muted-foreground">Not given</span> },
              { header: "Status", cell: (l) => <StatusBadge status={l.status} /> },
              { header: "Follow-up", cell: (l) => <FollowUp lead={l} /> },
            ]} actions={(l) => <Button size="sm" onClick={() => setCalling(l)} aria-label={`Call ${l.name}`}><Phone /> Call</Button>} />
          ) : <EmptyState icon={Users} title={leads.length ? "No leads match" : "No leads yet"} text={leads.length ? "Try another search or filter." : "Leads show up here when the admin assigns them to you."} />}
        </QueryView>
      </Panel>
      <LogCall lead={calling} onClose={() => setCalling(null)} />
    </>
  );
}
