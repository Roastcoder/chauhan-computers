import { BarChart3, Briefcase, FileText, FolderOpen, Globe, ImageIcon, LayoutDashboard, MessageSquare, Package, PhoneCall, Settings, Share2, ShoppingBag, Star, UserCog, Users, Wrench } from "lucide-react";
import { PanelShell } from "@/components/panel/PanelShell";
import { useApi } from "@/hooks/use-panel";
import type { ContactMessage } from "@/lib/types";

export default function AdminLayout() {
  const { data: messages = [] } = useApi<ContactMessage[]>("contact-messages", "/contact-messages");
  const groups = [
    { items: [{ icon: LayoutDashboard, label: "Dashboard", path: "/admin", pinned: true }] },
    {
      label: "Sales",
      items: [
        { icon: ShoppingBag, label: "Orders", path: "/admin/orders", pinned: true },
        { icon: Users, label: "Leads", path: "/admin/leads", pinned: true },
        { icon: MessageSquare, label: "Messages", path: "/admin/messages", pinned: true, badge: messages.filter((m) => !m.is_read).length },
        { icon: BarChart3, label: "Reports", path: "/admin/reports" },
      ],
    },
    {
      label: "Catalogue",
      items: [
        { icon: Package, label: "Products", path: "/admin/products" },
        { icon: FolderOpen, label: "Categories", path: "/admin/categories" },
      ],
    },
    {
      label: "Website",
      items: [
        { icon: Globe, label: "Website", path: "/admin/website" },
        { icon: ImageIcon, label: "Banners", path: "/admin/banners" },
        { icon: Wrench, label: "Services", path: "/admin/services" },
        { icon: Star, label: "Testimonials", path: "/admin/testimonials" },
        { icon: FileText, label: "Blog", path: "/admin/blogs" },
        { icon: Briefcase, label: "Careers", path: "/admin/careers" },
        { icon: Share2, label: "Social links", path: "/admin/social" },
      ],
    },
    {
      label: "Team",
      items: [
        { icon: PhoneCall, label: "Telecallers", path: "/admin/telecallers" },
        { icon: UserCog, label: "Users", path: "/admin/users" },
        { icon: Settings, label: "Settings", path: "/admin/settings" },
      ],
    },
  ];
  return <PanelShell title="Admin panel" home="/admin" groups={groups} />;
}
