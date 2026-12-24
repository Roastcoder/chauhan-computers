import { OrderList } from "@/components/panel/OrderList";
import { PageHeader } from "@/components/panel/ui";

export default function AdminOrders() {
  return (
    <>
      <PageHeader title="Orders" intro="Every checkout from the website. Open one to see its items and print the invoice." />
      <OrderList showCustomer />
    </>
  );
}
