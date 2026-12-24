import { Home, ShoppingBag, UserCircle } from "lucide-react";
import { PanelShell } from "@/components/panel/PanelShell";

const groups = [{
  items: [
    { icon: Home, label: "Home", path: "/customer" },
    { icon: ShoppingBag, label: "Orders", path: "/customer/orders" },
    { icon: UserCircle, label: "Profile", path: "/customer/profile" },
  ],
}];

export default function CustomerLayout() {
  return <PanelShell title="Your account" home="/customer" groups={groups} />;
}
