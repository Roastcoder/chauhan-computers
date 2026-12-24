import { useState } from "react";
import { Users } from "lucide-react";
import { DataTable } from "@/components/panel/DataTable";
import { Confirm, EmptyState, FilterPills, FormSheet, PageHeader, Panel, QueryView, SearchInput, SelectField, StatusBadge, Toolbar } from "@/components/panel/ui";
import { FormField } from "@/components/form-field";
import { Button } from "@/components/ui/button";
import { useAction, useApi } from "@/hooks/use-panel";
import { api } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { formatDate, formatPhone, humanize } from "@/lib/format";
import type { PanelUser } from "@/lib/types";

const ROLES: [string, string][] = [["customer", "Shops and sees their own orders."], ["telecaller", "Calls the leads assigned to them."], ["admin", "Can see and change everything."]];

export default function AdminUsers() {
  const { user } = useAuth();
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("all");
  const [editing, setEditing] = useState<PanelUser | null>(null);
  const query = useApi<PanelUser[]>("users", "/users");
  const users = query.data || [];
  const toggle = useAction<PanelUser>({ run: (u) => api.put(`/users/${u.id}`, { is_active: !u.is_active }), refresh: ["users"], success: (u) => `${u.full_name || u.email} marked ${u.is_active ? "inactive" : "active"}` });
  const term = search.trim().toLowerCase();
  const found = users.filter((u) => !term || [u.full_name, u.email, u.phone].some((v) => v?.toLowerCase().includes(term)));
  const rows = found.filter((u) => role === "all" || u.role === role);

  return (
    <>
      <PageHeader title="Users" intro="Everyone with an account. To add a telecaller, use the Telecallers page." />
      <Toolbar>
        <SearchInput value={search} onChange={setSearch} label="Search name, email or phone" />
        <FilterPills label="Filter by role" value={role} onChange={setRole} options={[{ value: "all", label: "Everyone", count: query.data && found.length }, ...ROLES.map(([value]) => ({ value, label: `${humanize(value)}s`, count: query.data && found.filter((u) => u.role === value).length }))]} />
      </Toolbar>
      <Panel flush>
        <QueryView queries={[query]}>
          {rows.length ? (
            <DataTable label="Users" rows={rows} rowKey={(u) => u.id} columns={[
              { header: "Name", cell: (u) => <>{u.full_name || "No name"}{u.id === user?.id && <span className="font-normal text-muted-foreground"> (you)</span>}</> },
              { header: "Email", cell: (u) => <span className="break-all">{u.email}</span> },
              { header: "Phone", cell: (u) => formatPhone(u.phone) || <span className="text-muted-foreground">Not given</span> },
              { header: "Role", cell: (u) => humanize(u.role) },
              { header: "Joined", cell: (u) => <span className="whitespace-nowrap">{formatDate(u.created_at)}</span> },
              { header: "Status", cell: (u) => <StatusBadge status={u.is_active ? "active" : "inactive"} /> },
            ]} actions={(u) => u.id === user?.id ? null : (
              <div className="flex gap-1">
                <Button variant="ghost" size="sm" aria-label={`Change role of ${u.full_name || u.email}`} onClick={() => setEditing(u)}>Role</Button>
                {u.is_active ? (
                  <Confirm title={`Mark ${u.full_name || u.email} inactive?`} text="Their record stays, and you can make them active again at any time." action="Mark inactive" onConfirm={() => toggle.mutate(u)}>
                    <Button variant="ghost" size="sm" aria-label={`Mark ${u.full_name || u.email} inactive`}>Deactivate</Button>
                  </Confirm>
                ) : <Button variant="ghost" size="sm" aria-label={`Mark ${u.full_name || u.email} active`} onClick={() => toggle.mutate(u)}>Activate</Button>}
              </div>
            )} />
          ) : <EmptyState icon={Users} title="No users match" text="Try another search or role." />}
        </QueryView>
      </Panel>
      {editing && <RoleForm key={editing.id} person={editing} onClose={() => setEditing(null)} />}
    </>
  );
}

function RoleForm({ person, onClose }: { person: PanelUser; onClose: () => void }) {
  const [role, setRole] = useState(person.role);
  const save = useAction({ run: () => api.put(`/users/${person.id}`, { role }), refresh: ["users"], success: "Role changed", onDone: onClose });
  return (
    <FormSheet open onClose={onClose} title="Change role" text={person.full_name || person.email} pending={save.isPending} submitLabel="Change role" onSubmit={() => (role === person.role ? onClose() : save.mutate())}>
      <FormField label="Role" hint={ROLES.find(([r]) => r === role)?.[1]}><SelectField value={role} onChange={(e) => setRole(e.target.value)}>{ROLES.map(([r]) => <option key={r} value={r}>{humanize(r)}</option>)}</SelectField></FormField>
    </FormSheet>
  );
}
