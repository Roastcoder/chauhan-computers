import { useState } from "react";
import { Link } from "react-router-dom";
import { isToday } from "date-fns";
import { IndianRupee, MessageSquare, ShoppingBag, Users } from "lucide-react";
import { BarList, byDay, DayBars } from "@/components/panel/charts";
import { DataTable } from "@/components/panel/DataTable";
import { Greeting } from "@/components/panel/Greeting";
import { OrderSheet } from "@/components/panel/OrderSheet";
import { EmptyState, Panel, QueryView, StatGrid, StatTile, StatusBadge, statusLabel } from "@/components/panel/ui";
import { Button } from "@/components/ui/button";
import { useApi, useLowStockLimit } from "@/hooks/use-panel";
import { formatDate, formatPhone, formatPrice, plural, toNumber } from "@/lib/format";
import { isPaid, LEAD_STATUSES, orderNumber, type ContactMessage, type Lead, type Order, type ProductRow } from "@/lib/types";

export default function AdminDashboard() {
  const [open, setOpen] = useState<Order | null>(null);
  const orders = useApi<Order[]>("orders", "/orders");
  const leads = useApi<Lead[]>("leads", "/leads");
  const products = useApi<ProductRow[]>("products", "/products/all");
  const messages = useApi<ContactMessage[]>("contact-messages", "/contact-messages");
  const limit = useLowStockLimit();

  const paid = orders.data?.filter(isPaid);
  const today = leads.data?.filter((l) => isToday(new Date(l.created_at)));
  const unread = messages.data?.filter((m) => !m.is_read);
  const stock = (products.data || [])
    .filter((p) => p.is_active && toNumber(p.stock_quantity) <= limit)
    .sort((a, b) => toNumber(a.stock_quantity) - toNumber(b.stock_quantity));

  return (
    <>
      <Greeting intro={today && unread ? `${plural(today.length, "new lead")} today, ${plural(unread.length, "unread message")}.` : undefined}>
        <Button asChild variant="outline"><Link to="/admin/leads">Add a lead</Link></Button>
        <Button asChild><Link to="/admin/products">Add a product</Link></Button>
      </Greeting>
      <StatGrid>
        <StatTile label="Sales" icon={IndianRupee} value={paid ? formatPrice(paid.reduce((sum, o) => sum + toNumber(o.amount), 0)) : "–"} note="All paid orders" to="/admin/orders" />
        <StatTile label="Paid orders" icon={ShoppingBag} value={paid?.length ?? "–"} note={orders.data ? `of ${orders.data.length} started` : undefined} to="/admin/orders" />
        <StatTile label="Leads today" icon={Users} value={today?.length ?? "–"} note={leads.data ? `${leads.data.length} in total` : undefined} to="/admin/leads" />
        <StatTile label="Unread messages" icon={MessageSquare} value={unread?.length ?? "–"} to="/admin/messages" />
      </StatGrid>

      <div className="grid gap-4 lg:grid-cols-3 lg:gap-6">
        <Panel title="New leads per day" className="lg:col-span-2">
          <QueryView queries={[leads]}><DayBars data={byDay((leads.data || []).map((l) => l.created_at), 14)} unit="leads" /></QueryView>
        </Panel>
        <Panel title="Leads by status" link={{ label: "All leads", path: "/admin/leads" }}>
          <QueryView queries={[leads]}><BarList items={LEAD_STATUSES.map((s) => ({ label: statusLabel(s), value: (leads.data || []).filter((l) => l.status === s).length }))} /></QueryView>
        </Panel>

        <Panel title="Recent orders" link={{ label: "All orders", path: "/admin/orders" }} flush className="lg:col-span-2">
          <QueryView queries={[orders]}>
            {orders.data?.length ? (
              <DataTable label="Recent orders" rows={orders.data.slice(0, 6)} rowKey={(o) => o.id} onOpen={setOpen} columns={[
                { header: "Order", cell: orderNumber },
                { header: "Customer", cell: (o) => o.customer_name || "Unknown" },
                { header: "Date", cell: (o) => formatDate(o.created_at) },
                { header: "Status", cell: (o) => <StatusBadge status={o.status} /> },
                { header: "Amount", cell: (o) => formatPrice(o.amount), right: true },
              ]} />
            ) : <EmptyState icon={ShoppingBag} title="No orders yet" />}
          </QueryView>
        </Panel>

        <Panel title="Running low" intro={`${limit} or fewer left`} link={{ label: "Products", path: "/admin/products" }}>
          <QueryView queries={[products]}>
            {stock.length ? (
              <>
                <ul className="-my-3 divide-y">
                  {stock.slice(0, 6).map((p) => (
                    <li key={p.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                      <span className="min-w-0 truncate font-medium">{p.name}</span>
                      <StatusBadge status={toNumber(p.stock_quantity) ? "pending" : "failed"} label={toNumber(p.stock_quantity) ? `${p.stock_quantity} left` : "Out of stock"} />
                    </li>
                  ))}
                </ul>
                {stock.length > 6 && <p className="mt-4 text-sm text-muted-foreground">And {stock.length - 6} more.</p>}
              </>
            ) : <p className="text-sm text-muted-foreground">Everything is above your limit.</p>}
          </QueryView>
        </Panel>

        <Panel title="Latest leads" link={{ label: "All leads", path: "/admin/leads" }} flush className="lg:col-span-3">
          <QueryView queries={[leads]}>
            {leads.data?.length ? (
              <DataTable label="Latest leads" rows={leads.data.slice(0, 5)} rowKey={(l) => l.id} columns={[
                { header: "Name", cell: (l) => l.name },
                { header: "Phone", cell: (l) => <span className="tabular-nums">{formatPhone(l.phone)}</span> },
                { header: "Interested in", cell: (l) => l.product_interest || "Not given" },
                { header: "From", cell: (l) => statusLabel(l.source) },
                { header: "Status", cell: (l) => <StatusBadge status={l.status} /> },
              ]} />
            ) : <EmptyState icon={Users} title="No leads yet" />}
          </QueryView>
        </Panel>
      </div>
      <OrderSheet order={open} onClose={() => setOpen(null)} showCustomer />
    </>
  );
}
