import { useState } from "react";
import { CalendarClock, Phone } from "lucide-react";
import { FollowUp, followUpState, LogCall } from "@/components/panel/LogCall";
import { EmptyState, PageHeader, Panel, QueryView } from "@/components/panel/ui";
import { Button } from "@/components/ui/button";
import { useApi } from "@/hooks/use-panel";
import { formatPhone } from "@/lib/format";
import type { Lead } from "@/lib/types";

const SECTIONS = [["overdue", "Overdue"], ["today", "Today"], ["upcoming", "Coming up"]] as const;

export default function TelecallerFollowups() {
  const [calling, setCalling] = useState<Lead | null>(null);
  const query = useApi<Lead[]>("leads", "/leads");
  const leads = (query.data || [])
    .filter((l) => followUpState(l))
    .sort((a, b) => new Date(a.follow_up_at!).getTime() - new Date(b.follow_up_at!).getTime());

  return (
    <>
      <PageHeader title="Follow-ups" intro="People you said you'd call back, earliest first." />
      <QueryView queries={[query]}>
        {leads.length ? (
          <div className="space-y-4 lg:space-y-6">
            {SECTIONS.map(([state, title]) => {
              const rows = leads.filter((l) => followUpState(l) === state);
              if (!rows.length) return null;
              return (
                <Panel key={state} title={`${title} (${rows.length})`} flush>
                  <ul className="divide-y">
                    {rows.map((lead) => (
                      <li key={lead.id} className="flex items-center justify-between gap-4 px-5 py-4">
                        <div className="min-w-0 text-sm">
                          <p className="text-base font-semibold">{lead.name}</p>
                          <p className="text-muted-foreground">{[formatPhone(lead.phone), lead.product_interest].filter(Boolean).join(", ")}</p>
                          <p className="mt-0.5"><FollowUp lead={lead} /></p>
                        </div>
                        <Button size="sm" onClick={() => setCalling(lead)} aria-label={`Call ${lead.name}`}><Phone /> Call</Button>
                      </li>
                    ))}
                  </ul>
                </Panel>
              );
            })}
          </div>
        ) : <Panel><EmptyState icon={CalendarClock} title="Nothing to follow up" text="Set a “call again” date when you save a call and it will show up here." /></Panel>}
      </QueryView>
      <LogCall lead={calling} onClose={() => setCalling(null)} />
    </>
  );
}
