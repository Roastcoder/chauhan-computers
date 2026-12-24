import { useState } from "react";
import { Download, Mail, MailOpen, Trash2 } from "lucide-react";
import { DataTable } from "@/components/panel/DataTable";
import { Confirm, EmptyState, FilterPills, IconButton, PageHeader, Panel, QueryView, SearchInput, StatusBadge, Toolbar } from "@/components/panel/ui";
import { Button } from "@/components/ui/button";
import { useAction, useApi } from "@/hooks/use-panel";
import { api } from "@/integrations/supabase/client";
import { downloadCsv, formatDate } from "@/lib/format";
import type { ContactMessage, Subscriber } from "@/lib/types";

export default function AdminMessages() {
  const [view, setView] = useState("all");
  const [search, setSearch] = useState("");
  const messages = useApi<ContactMessage[]>("contact-messages", "/contact-messages");
  const subscribers = useApi<Subscriber[]>("newsletter", "/newsletter");
  const markRead = useAction<string>({ run: (id) => api.put(`/contact-messages/${id}/read`, {}), refresh: ["contact-messages"] });
  const deleteMessage = useAction<string>({ run: (id) => api.delete(`/contact-messages/${id}`), refresh: ["contact-messages"], success: "Message deleted" });
  const deleteSubscriber = useAction<string>({ run: (id) => api.delete(`/newsletter/${id}`), refresh: ["newsletter"], success: "Subscriber removed" });

  const all = messages.data || [];
  const term = search.trim().toLowerCase();
  const has = (...values: (string | null)[]) => !term || values.some((v) => v?.toLowerCase().includes(term));
  const shown = all.filter((m) => (view !== "unread" || !m.is_read) && has(m.name, m.email, m.subject, m.message));
  const people = (subscribers.data || []).filter((s) => has(s.email));
  const newsletter = view === "newsletter";

  return (
    <>
      <PageHeader title="Messages" intro="Notes sent from the contact form, and people who signed up for the newsletter.">
        {newsletter && !!subscribers.data?.length && (
          <Button variant="outline" onClick={() => downloadCsv("subscribers.csv", ["Email", "Joined"], subscribers.data.map((s) => [s.email, formatDate(s.created_at)]))}><Download /> Export CSV</Button>
        )}
      </PageHeader>
      <Toolbar>
        <SearchInput value={search} onChange={setSearch} label={newsletter ? "Search emails" : "Search messages"} />
        <FilterPills label="View" value={view} onChange={setView} options={[
          { value: "all", label: "All messages", count: messages.data?.length },
          { value: "unread", label: "Unread", count: messages.data && all.filter((m) => !m.is_read).length },
          { value: "newsletter", label: "Newsletter", count: subscribers.data?.length },
        ]} />
      </Toolbar>
      <Panel flush>
        {newsletter ? (
          <QueryView queries={[subscribers]}>
            {people.length ? (
              <DataTable label="Newsletter subscribers" rows={people} rowKey={(s) => s.id} columns={[
                { header: "Email", cell: (s) => <span className="break-all">{s.email}</span> },
                { header: "Joined", cell: (s) => formatDate(s.created_at) },
                { header: "Status", cell: (s) => <StatusBadge status={s.is_active ? "active" : "inactive"} /> },
              ]} actions={(s) => (
                <Confirm title={`Remove ${s.email}?`} text="They come off the newsletter list." action="Remove" onConfirm={() => deleteSubscriber.mutate(s.id)}><IconButton icon={Trash2} label={`Remove ${s.email}`} danger /></Confirm>
              )} />
            ) : <EmptyState icon={Mail} title={term ? "No emails match" : "No subscribers yet"} />}
          </QueryView>
        ) : (
          <QueryView queries={[messages]}>
            {shown.length ? (
              <ul className="divide-y">
                {shown.map((m) => (
                  <li key={m.id} className="px-5 py-5">
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <p className="flex flex-wrap items-center gap-2 font-semibold">{m.name}{!m.is_read && <StatusBadge status="new" label="Unread" />}</p>
                        <p className="break-words text-sm text-muted-foreground">{[m.email, formatDate(m.created_at, "d MMM, h:mm a")].filter(Boolean).join(", ")}</p>
                      </div>
                      <div className="-mt-1 flex shrink-0">
                        {!m.is_read && <IconButton icon={MailOpen} label={`Mark ${m.name}'s message as read`} disabled={markRead.isPending} onClick={() => markRead.mutate(m.id)} />}
                        <Confirm title={`Delete the message from ${m.name}?`} text="This can't be undone." onConfirm={() => deleteMessage.mutate(m.id)}><IconButton icon={Trash2} label={`Delete ${m.name}'s message`} danger /></Confirm>
                      </div>
                    </div>
                    {m.subject && <p className="mt-3 font-medium">{m.subject}</p>}
                    <p className="mt-1 max-w-[75ch] whitespace-pre-line break-words">{m.message}</p>
                    {m.email && (
                      <Button asChild variant="outline" size="sm" className="mt-3">
                        <a href={`mailto:${m.email}?subject=${encodeURIComponent(`Re: ${m.subject || "Your message to Chauhan Computers"}`)}`} onClick={() => !m.is_read && markRead.mutate(m.id)}><Mail /> Reply by email</a>
                      </Button>
                    )}
                  </li>
                ))}
              </ul>
            ) : <EmptyState icon={Mail} title={term ? "No messages match" : view === "unread" ? "Nothing unread" : "No messages yet"} />}
          </QueryView>
        )}
      </Panel>
    </>
  );
}
