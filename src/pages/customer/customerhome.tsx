import { useState } from "react";
import { Link } from "react-router-dom";
import { Gift, MessageSquare, ShoppingBag } from "lucide-react";
import { DataTable } from "@/components/panel/DataTable";
import { Greeting } from "@/components/panel/Greeting";
import { OrderSheet } from "@/components/panel/OrderSheet";
import { EmptyState, Panel, QueryView, StatGrid, StatTile, StatusBadge } from "@/components/panel/ui";
import { Button } from "@/components/ui/button";
import { useApi } from "@/hooks/use-panel";
import { formatDate, formatPrice } from "@/lib/format";
import { isOpenLead, isPaid, orderNumber, type Lead, type Order } from "@/lib/types";

interface PointsEntry {
  id: string;
  type: string;
  points: number;
  description: string | null;
  created_at: string;
}

export default function CustomerHome() {
  const [open, setOpen] = useState<Order | null>(null);
  const orders = useApi<Order[]>("orders", "/orders");
  const enquiries = useApi<Lead[]>("enquiries", "/enquiries");
  const loyalty = useApi<{ points: number } | null>("loyalty", "/loyalty");
  const history = useApi<PointsEntry[]>("loyalty-history", "/loyalty/transactions");
  const dash = <span aria-label="Not available">–</span>;

  return (
    <>
      <Greeting intro="Your orders, invoices and reward points.">
        <Button asChild><Link to="/category/all">Shop</Link></Button>
      </Greeting>
      <StatGrid className="lg:grid-cols-3">
        <StatTile label="Paid orders" icon={ShoppingBag} value={orders.data ? orders.data.filter(isPaid).length : dash} to="/customer/orders" />
        <StatTile label="Reward points" icon={Gift} value={loyalty.isSuccess ? (loyalty.data?.points || 0).toLocaleString("en-IN") : dash} note="1 point for every ₹100 you spend" />
        <StatTile label="Open enquiries" icon={MessageSquare} value={enquiries.data ? enquiries.data.filter(isOpenLead).length : dash} />
      </StatGrid>

      <div className="grid gap-4 lg:grid-cols-3 lg:gap-6">
        <Panel title="Recent orders" link={{ label: "All orders", path: "/customer/orders" }} flush className="lg:col-span-2">
          <QueryView queries={[orders]}>
            {orders.data?.length ? (
              <DataTable label="Recent orders" rows={orders.data.slice(0, 5)} rowKey={(o) => o.id} onOpen={setOpen} columns={[
                { header: "Order", cell: orderNumber },
                { header: "Date", cell: (o) => formatDate(o.created_at) },
                { header: "Status", cell: (o) => <StatusBadge status={o.status} /> },
                { header: "Amount", cell: (o) => formatPrice(o.amount), right: true },
              ]} />
            ) : (
              <EmptyState icon={ShoppingBag} title="No orders yet" text="Anything you buy online shows up here with its invoice.">
                <Button asChild variant="outline"><Link to="/category/all">See all products</Link></Button>
              </EmptyState>
            )}
          </QueryView>
        </Panel>
        <Panel title="Points history">
          <QueryView queries={[history]} rows={3}>
            {history.data?.length ? (
              <ul className="-my-3 divide-y">
                {history.data.slice(0, 6).map((entry) => (
                  <li key={entry.id} className="flex justify-between gap-3 py-3 text-sm">
                    <div className="min-w-0">
                      <p className="break-words font-medium">{entry.description || (entry.type === "earn" ? "Earned on a purchase" : "Points used")}</p>
                      <p className="text-muted-foreground">{formatDate(entry.created_at)}</p>
                    </div>
                    <p className="shrink-0 font-semibold tabular-nums">{entry.type === "earn" ? "+" : "−"}{Math.abs(entry.points)}</p>
                  </li>
                ))}
              </ul>
            ) : <p className="text-sm text-muted-foreground">You'll see points here after your first paid order.</p>}
          </QueryView>
        </Panel>
        {!!enquiries.data?.length && (
          <Panel title="Your enquiries" flush className="lg:col-span-3">
            <DataTable label="Your enquiries" rows={enquiries.data} rowKey={(l) => l.id} columns={[
              { header: "About", cell: (l) => l.product_interest || "General enquiry" },
              { header: "Sent", cell: (l) => formatDate(l.created_at) },
              { header: "Status", cell: (l) => <StatusBadge status={l.status} /> },
            ]} />
          </Panel>
        )}
      </div>
      <OrderSheet order={open} onClose={() => setOpen(null)} />
    </>
  );
}
