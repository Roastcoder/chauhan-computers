import { CheckCircle2, Clock, IndianRupee } from "lucide-react";
import { OrderList } from "@/components/panel/OrderList";
import { PageHeader, StatGrid, StatTile } from "@/components/panel/ui";
import { useApi } from "@/hooks/use-panel";
import { formatPrice, toNumber } from "@/lib/format";
import { isPaid, type Order } from "@/lib/types";

export default function CustomerOrders() {
  const { data: orders } = useApi<Order[]>("orders", "/orders");
  const paid = orders?.filter(isPaid);
  return (
    <>
      <PageHeader title="Orders" intro="Open an order to see what's in it or to print its invoice." />
      <StatGrid className="lg:grid-cols-3">
        <StatTile label="Total spent" icon={IndianRupee} value={paid ? formatPrice(paid.reduce((sum, o) => sum + toNumber(o.amount), 0)) : "–"} />
        <StatTile label="Paid" icon={CheckCircle2} value={paid?.length ?? "–"} />
        <StatTile label="Not paid" icon={Clock} value={orders?.filter((o) => ["created", "pending"].includes(o.status)).length ?? "–"} />
      </StatGrid>
      <OrderList />
    </>
  );
}
