import { isToday } from "date-fns";
import { CalendarClock, CheckCircle2, PhoneCall, Users } from "lucide-react";
import { BarList, byDay, DayBars } from "@/components/panel/charts";
import { followUpState } from "@/components/panel/LogCall";
import { PageHeader, Panel, QueryView, StatGrid, StatTile, statusLabel } from "@/components/panel/ui";
import { useApi } from "@/hooks/use-panel";
import { CALL_OUTCOMES, LEAD_STATUSES, type Call, type Lead } from "@/lib/types";

export default function TelecallerPerformance() {
  const callsQuery = useApi<Call[]>("calls", "/calls");
  const leadsQuery = useApi<Lead[]>("leads", "/leads");
  const calls = callsQuery.data || [];
  const leads = leadsQuery.data || [];
  const converted = leads.filter((l) => l.status === "converted").length;

  return (
    <>
      <PageHeader title="Results" intro="Your calls and what became of your leads." />
      <QueryView queries={[callsQuery, leadsQuery]}>
        <StatGrid>
          <StatTile label="Calls today" icon={PhoneCall} value={calls.filter((c) => isToday(new Date(c.created_at))).length} note={`${calls.length} in total`} />
          <StatTile label="Leads assigned" icon={Users} value={leads.length} to="/telecaller" />
          <StatTile label="Converted" icon={CheckCircle2} value={converted} note={leads.length ? `${Math.round((converted / leads.length) * 100)}% of your leads` : undefined} />
          <StatTile label="Follow-ups waiting" icon={CalendarClock} value={leads.filter(followUpState).length} note={`${leads.filter((l) => followUpState(l) === "overdue").length} overdue`} to="/telecaller/followups" />
        </StatGrid>
        <div className="grid gap-4 lg:grid-cols-2 lg:gap-6">
          <Panel title="Calls per day" className="lg:col-span-2"><DayBars data={byDay(calls.map((c) => c.created_at), 14)} unit="calls" /></Panel>
          <Panel title="Leads by status"><BarList items={LEAD_STATUSES.map((s) => ({ label: statusLabel(s), value: leads.filter((l) => l.status === s).length }))} /></Panel>
          <Panel title="Call outcomes"><BarList items={CALL_OUTCOMES.map((o) => ({ label: statusLabel(o), value: calls.filter((c) => c.outcome === o).length }))} /></Panel>
        </div>
      </QueryView>
    </>
  );
}
