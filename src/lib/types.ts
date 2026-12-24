/** Rows as the API returns them. DECIMAL columns arrive as strings. */
export interface Lead {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  source: string;
  status: string;
  product_interest: string | null;
  notes: string | null;
  assigned_to: string | null;
  follow_up_at: string | null;
  created_at: string;
}

export interface Call {
  id: string;
  lead_id: string;
  telecaller_id: string;
  outcome: string;
  remarks: string | null;
  follow_up_at: string | null;
  created_at: string;
  lead_name?: string;
  lead_phone?: string;
}

export interface Remark {
  id: string;
  remark: string;
  created_at: string;
}

export interface OrderItem {
  product_name: string | null;
  quantity: number;
  price: string | number;
}

export interface Order {
  id: string;
  receipt: string | null;
  amount: string | number;
  status: string;
  razorpay_payment_id: string | null;
  created_at: string;
  customer_name: string | null;
  customer_email: string | null;
  customer_phone: string | null;
  customer_address?: string | null;
  shipping_address?: string | null;
  items?: OrderItem[];
}

export interface PanelUser {
  id: string;
  email: string;
  full_name: string | null;
  phone: string | null;
  role: string;
  is_active: boolean;
  created_at: string;
}

export interface ProductRow {
  id: string;
  name: string;
  category: string;
  brand: string | null;
  price: string | number;
  description: string | null;
  images: string[] | null;
  specs: ProductSpecs | null;
  stock_quantity: number | null;
  is_active: boolean;
}

export interface ProductSpecs {
  list?: string[];
  badge?: string;
  originalPrice?: number;
  [key: string]: unknown;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string | null;
  subject: string | null;
  message: string;
  is_read: boolean;
  created_at: string;
}

export interface Subscriber {
  id: string;
  email: string;
  is_active: boolean;
  created_at: string;
}

export const LEAD_STATUSES = ["new", "contacted", "interested", "converted", "not_interested"];
export const LEAD_SOURCES = ["meta", "google", "manual", "website", "whatsapp"];
export const CALL_OUTCOMES = ["answered", "not_answered", "busy", "wrong_number", "callback"];

export function isOpenLead(lead: Lead): boolean {
  return !["converted", "not_interested"].includes(lead.status);
}

export function isPaid(order: Order): boolean {
  return order.status === "paid" || order.status === "delivered";
}

export function orderNumber(order: Pick<Order, "id" | "receipt">): string {
  return order.receipt?.split("_")[1] || order.id.replace(/^order_/, "").slice(0, 10);
}
