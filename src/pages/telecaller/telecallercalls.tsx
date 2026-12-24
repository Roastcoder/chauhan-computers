import { useState } from "react";
import { PhoneCall } from "lucide-react";
import { DataTable } from "@/components/panel/DataTable";
import { EmptyState, PageHeader, Panel, QueryView, SearchInput, SelectField, StatusBadge, statusLabel, Toolbar } from "@/components/panel/ui";
import { useApi } from "@/hooks/use-panel";
import { formatDate, formatPhone } from "@/lib/format";
import { CALL_OUTCOMES, type Call } from "@/lib/types";

export default function TelecallerCalls() {
  const [search, setSearch] = useState("");
  const [outcome, setOutcome] = useState("");
  const query = useApi<Call[]>("calls", "/calls");
  const calls = query.data || [];
  const term = search.trim().toLowerCase();
  const rows = calls.filter((c) => (!outcome || c.outcome === outcome) && (!term || [c.lead_name, c.lead_phone, c.remarks].some((v) => v?.toLowerCase().includes(term))));

  return (
    <>
      <PageHeader title="Calls" intro="Every call you've logged, newest first." />
      <Toolbar>
        <SearchInput value={search} onChange={setSearch} label="Search name, phone or notes" />
        <SelectField aria-label="Outcome" wrapClassName="w-full sm:w-48" value={outcome} onChange={(e) => setOutcome(e.target.value)}>
          <option value="">All outcomes</option>
          {CALL_OUTCOMES.map((o) => <option key={o} value={o}>{statusLabel(o)}</option>)}
        </SelectField>
      </Toolbar>
      <Panel flush>
        <QueryView queries={[query]} rows={6}>
          {rows.length ? (
            <DataTable label="Calls" rows={rows} rowKey={(c) => c.id} columns={[
              { header: "Lead", cell: (c) => c.lead_name || "Deleted lead" },
              { header: "Phone", cell: (c) => <span className="whitespace-nowrap tabular-nums">{formatPhone(c.lead_phone) || "Not available"}</span> },
              { header: "When", cell: (c) => <span className="whitespace-nowrap">{formatDate(c.created_at, "d MMM, h:mm a")}</span> },
              { header: "Outcome", cell: (c) => <StatusBadge status={c.outcome} /> },
              { header: "Notes", cell: (c) => c.remarks || <span className="text-muted-foreground">None</span>, className: "max-w-sm" },
            ]} />
          ) : <EmptyState icon={PhoneCall} title={calls.length ? "No calls match" : "No calls yet"} text={calls.length ? "Try another search or outcome." : "Open a lead, call them, and save what happened."} />}
        </QueryView>
      </Panel>
    </>
  );
}
