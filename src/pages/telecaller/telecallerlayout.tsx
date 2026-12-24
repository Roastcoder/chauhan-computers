import { CalendarClock, PhoneCall, TrendingUp, Users } from "lucide-react";
import { PanelShell } from "@/components/panel/PanelShell";

const groups = [{
  items: [
    { icon: Users, label: "Leads", path: "/telecaller" },
    { icon: CalendarClock, label: "Follow-ups", path: "/telecaller/followups" },
    { icon: PhoneCall, label: "Calls", path: "/telecaller/calls" },
    { icon: TrendingUp, label: "Results", path: "/telecaller/performance" },
  ],
}];

export default function TelecallerLayout() {
  return <PanelShell title="Telecaller panel" home="/telecaller" groups={groups} />;
}
