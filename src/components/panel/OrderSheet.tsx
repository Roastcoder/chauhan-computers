import { Download } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Facts, QueryView, SideSheet, StatusBadge } from "@/components/panel/ui";
import { useApi } from "@/hooks/use-panel";
import { useStoreInfo } from "@/hooks/use-store-info";
import { formatDate, formatPhone, formatPrice, toNumber } from "@/lib/format";
import { printInvoice } from "@/lib/invoice";
import { isPaid, orderNumber, type Order } from "@/lib/types";

const EXPLAIN: Record<string, string> = {
  created: "Checkout was started but the payment never came through.",
  failed: "The bank or payment gateway turned the payment down.",
  cancelled: "This order was cancelled before payment.",
};

export function OrderSheet({ order, onClose, showCustomer }: { order: Order | null; onClose: () => void; showCustomer?: boolean }) {
  const store = useStoreInfo();
  const query = useApi<Order>("order-details", `/orders/${order?.id}`, !!order);
  const details = query.data;
  const invoice = () => {
    if (details && !printInvoice(details, store)) toast.error("Your browser blocked the invoice window. Allow pop-ups for this site and try again.");
  };
  return (
    <SideSheet open={!!order} onClose={onClose} title={order ? `Order ${orderNumber(order)}` : "Order"} text={order ? formatDate(order.created_at, "d MMM yyyy, h:mm a") : undefined}
      footer={details && isPaid(details) ? <Button onClick={invoice}><Download /> Invoice</Button> : undefined}>
      <QueryView queries={[query]}>
        {details && (
          <div className="space-y-7">
            <div>
              <StatusBadge status={details.status} />
              {EXPLAIN[details.status] && <p className="mt-2 text-sm text-muted-foreground">{EXPLAIN[details.status]}</p>}
            </div>
            <div>
              <h3 className="mb-1 font-semibold">Items</h3>
              <ul className="divide-y">
                {details.items?.map((item, i) => (
                  <li key={i} className="flex justify-between gap-4 py-3 text-sm">
                    <div><p className="font-medium">{item.product_name || "Item no longer listed"}</p><p className="text-muted-foreground">{item.quantity} × {formatPrice(item.price)}</p></div>
                    <p className="font-medium tabular-nums">{formatPrice(toNumber(item.price) * item.quantity)}</p>
                  </li>
                ))}
              </ul>
              <div className="flex justify-between border-t border-foreground pt-3 font-semibold"><span>{isPaid(details) ? "Total paid" : "Total"}</span><span className="tabular-nums">{formatPrice(details.amount)}</span></div>
            </div>
            <Facts items={[
              ...(showCustomer ? [["Customer", details.customer_name], ["Email", details.customer_email]] as [string, string | null][] : []),
              ["Phone", formatPhone(details.customer_phone)],
              ["Deliver to", details.shipping_address || details.customer_address],
              ["Order ID", details.id],
              ["Payment ID", details.razorpay_payment_id || "None yet"],
            ]} />
          </div>
        )}
      </QueryView>
    </SideSheet>
  );
}
