import { format } from "date-fns";
import type { ReactNode } from "react";
import { useAuth } from "@/lib/auth";
import { PageHeader } from "@/components/panel/ui";

export function Greeting({ intro, children }: { intro?: ReactNode; children?: ReactNode }) {
  const { profile } = useAuth();
  const hour = new Date().getHours();
  const part = hour < 12 ? "morning" : hour < 17 ? "afternoon" : "evening";
  const name = profile?.full_name?.split(" ")[0];
  return (
    <>
      <p className="mb-1 text-sm text-muted-foreground">{format(new Date(), "EEEE, d MMMM")}</p>
      <PageHeader title={`Good ${part}${name ? `, ${name}` : ""}`} intro={intro}>{children}</PageHeader>
    </>
  );
}
