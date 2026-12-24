import { useState } from "react";
import { differenceInCalendarDays, endOfDay, format, startOfDay, subDays } from "date-fns";
import { CheckCircle2, Download, IndianRupee, PhoneCall, Users } from "lucide-react";
import { BarList, byDay, DayBars } from "@/components/panel/charts";
import { DataTable } from "@/components/panel/DataTable";
import { FilterPills, PageHeader, Panel, QueryView, StatGrid, StatTile, statusLabel } from "@/components/panel/ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useApi } from "@/hooks/use-panel";
import { downloadCsv, formatDate, formatPrice, plural, toNumber } from "@/lib/format";
import { CALL_OUTCOMES, isPaid, LEAD_SOURCES, LEAD_STATUSES, type Call, type Lead, type Order, type PanelUser } from "@/lib/types";

const iso = (date: Date) => format(date, "yyyy-MM-dd");
const daysAgo = (days: number) => iso(subDays(new Date(), days - 1));

export default function AdminReports() {
  const [from, setFrom] = useState(() => daysAgo(30));
  const [to, setTo] = useState(() => iso(new Date()));
  const leadsQuery = useApi<Lead[]>("leads", "/leads");
  const callsQuery = useApi<Call[]>("calls", "/calls");
  const ordersQuery = useApi<Order[]>("orders", "/orders");
  const team = useApi<PanelUser[]>("users", "/users?role=telecaller");

  const start = from ? startOfDay(new Date(`${from}T00:00`)) : null;
  const end = to ? endOfDay(new Date(`${to}T00:00`)) : null;
  const valid = !!start && !!end && start <= end;
  const within = <T extends { created_at: string }>(rows: T[] = []) => rows.filter((r) => { const d = new Date(r.created_at); return valid && d >= start && d <= end; });
  const leads = within(leadsQuery.data);
  const calls = within(callsQuery.data);
  const paid = within(ordersQuery.data).filter(isPaid);
  const converted = leads.filter((l) => l.status === "converted").length;
  const days = valid ? differenceInCalendarDays(end, start) + 1 : 0;
  const preset = to === iso(new Date()) ? [7, 30, 90].find((d) => from === daysAgo(d)) : undefined;
  const names = new Map((team.data || []).map((t) => [t.id, t.full_name || t.email]));
  // Sources outside the usual five still count towards the total.
  const sources = [...new Set([...LEAD_SOURCES, ...leads.map((l) => l.source)])];

  const exportLeads = () => downloadCsv(`leads-${from}-to-${to}.csv`, ["Name", "Phone", "Email", "Source", "Status", "Interested in", "Assigned to", "Added"],
    leads.map((l) => [l.name, l.phone, l.email, statusLabel(l.source), statusLabel(l.status), l.product_interest, names.get(l.assigned_to || "") || "", formatDate(l.created_at, "yyyy-MM-dd HH:mm")]));

  return (
    <>
      <PageHeader title="Reports" intro="Leads, calls and sales for the dates you pick."><Button variant="outline" disabled={!leads.length} onClick={exportLeads}><Download /> Export leads</Button></PageHeader>
      <div className="mb-4 flex flex-wrap items-center gap-3 lg:mb-6">
        <FilterPills label="Period" value={String(preset || "")} onChange={(d) => { setFrom(daysAgo(Number(d))); setTo(iso(new Date())); }} options={[7, 30, 90].map((d) => ({ value: String(d), label: `Last ${d} days` }))} />
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <label className="flex items-center gap-2">From <Input type="date" className="w-40" value={from} max={to} onChange={(e) => setFrom(e.target.value)} /></label>
          <label className="flex items-center gap-2">to <Input type="date" className="w-40" value={to} min={from} onChange={(e) => setTo(e.target.value)} /></label>
        </div>
      </div>
      {!valid && <p role="alert" className="mb-4 text-sm text-destructive">Pick a start date that comes before the end date.</p>}
      <QueryView queries={[leadsQuery, callsQuery, ordersQuery]}>
        <StatGrid>
          <StatTile label="Sales" icon={IndianRupee} value={formatPrice(paid.reduce((sum, o) => sum + toNumber(o.amount), 0))} note={plural(paid.length, "paid order")} />
          <StatTile label="New leads" icon={Users} value={leads.length} />
          <StatTile label="Converted" icon={CheckCircle2} value={converted} note={leads.length ? `${((converted / leads.length) * 100).toFixed(1)}% of new leads` : undefined} />
          <StatTile label="Calls" icon={PhoneCall} value={calls.length} />
        </StatGrid>
        <div className="grid gap-4 lg:grid-cols-2 lg:gap-6">
          {valid && days <= 92 && <Panel title="New leads per day" className="lg:col-span-2"><DayBars data={byDay(leads.map((l) => l.created_at), days, end)} unit="leads" /></Panel>}
          <Panel title="Where leads came from"><BarList items={sources.map((s) => ({ label: statusLabel(s), value: leads.filter((l) => l.source === s).length }))} /></Panel>
          <Panel title="Where they stand now"><BarList items={LEAD_STATUSES.map((s) => ({ label: statusLabel(s), value: leads.filter((l) => l.status === s).length }))} /></Panel>
          <Panel title="Call outcomes"><BarList items={CALL_OUTCOMES.map((o) => ({ label: statusLabel(o), value: calls.filter((c) => c.outcome === o).length }))} /></Panel>
          <Panel title="By telecaller" flush>
            {team.data?.length ? (
              <DataTable label="Results by telecaller" rows={team.data} rowKey={(t) => t.id} columns={[
                { header: "Name", cell: (t) => t.full_name || t.email },
                { header: "Calls", right: true, cell: (t) => calls.filter((c) => c.telecaller_id === t.id).length },
                { header: "Leads", right: true, cell: (t) => leads.filter((l) => l.assigned_to === t.id).length },
                { header: "Converted", right: true, cell: (t) => leads.filter((l) => l.assigned_to === t.id && l.status === "converted").length },
              ]} />
            ) : <p className="px-5 pb-5 text-sm text-muted-foreground">No telecallers yet.</p>}
          </Panel>
        </div>
      </QueryView>
    </>
  );
}
