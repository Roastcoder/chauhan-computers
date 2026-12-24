import { useState } from "react";
import { ShoppingBag } from "lucide-react";
import { DataTable, type Column } from "@/components/panel/DataTable";
import { OrderSheet } from "@/components/panel/OrderSheet";
import { EmptyState, FilterPills, Panel, QueryView, SearchInput, StatusBadge, Toolbar } from "@/components/panel/ui";
import { useApi } from "@/hooks/use-panel";
import { formatDate, formatPrice } from "@/lib/format";
import { isPaid, orderNumber, type Order } from "@/lib/types";

const FILTERS: { value: string; label: string; match: (o: Order) => boolean }[] = [
  { value: "all", label: "All", match: () => true },
  { value: "paid", label: "Paid", match: isPaid },
  { value: "unpaid", label: "Not paid", match: (o) => ["created", "pending"].includes(o.status) },
  { value: "closed", label: "Failed or cancelled", match: (o) => ["failed", "cancelled"].includes(o.status) },
];

/** Searchable order table with a detail sheet, shared by the shop and the customer. */
export function OrderList({ showCustomer }: { showCustomer?: boolean }) {
  const [open, setOpen] = useState<Order | null>(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const query = useApi<Order[]>("orders", "/orders");
  const orders = query.data || [];
  const term = search.trim().toLowerCase();
  const found = orders.filter((o) => !term || [o.id, o.receipt, showCustomer && o.customer_name, showCustomer && o.customer_email, showCustomer && o.customer_phone]
    .some((v) => v && String(v).toLowerCase().includes(term)));
  const rows = found.filter(FILTERS.find((f) => f.value === filter)!.match);

  const columns: Column<Order>[] = [
    { header: "Order", cell: orderNumber },
    ...(showCustomer ? [{
      header: "Customer",
      cell: (o: Order) => <><span className="block font-medium">{o.customer_name || "Unknown"}</span><span className="block text-muted-foreground">{o.customer_email}</span></>,
    }] : []),
    { header: "Date", cell: (o) => formatDate(o.created_at, "d MMM yyyy, h:mm a") },
    { header: "Status", cell: (o) => <StatusBadge status={o.status} /> },
    { header: "Amount", cell: (o) => <span className="font-medium">{formatPrice(o.amount)}</span>, right: true },
  ];

  return (
    <>
      <Toolbar>
        <SearchInput value={search} onChange={setSearch} label={showCustomer ? "Search order, name, email or phone" : "Search by order number"} />
        <FilterPills label="Filter by status" value={filter} onChange={setFilter} options={FILTERS.map((f) => ({ value: f.value, label: f.label, count: query.data ? found.filter(f.match).length : undefined }))} />
      </Toolbar>
      <Panel flush>
        <QueryView queries={[query]} rows={6}>
          {rows.length ? <DataTable label="Orders" rows={rows} columns={columns} rowKey={(o) => o.id} onOpen={setOpen} />
            : <EmptyState icon={ShoppingBag} title={orders.length ? "No orders match" : "No orders yet"} text={orders.length ? "Try another search or filter." : "Orders show up here once checkout has been started."} />}
        </QueryView>
      </Panel>
      <OrderSheet order={open} onClose={() => setOpen(null)} showCustomer={showCustomer} />
    </>
  );
}
