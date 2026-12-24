import badge from "@/assets/logo-badge.png";
import type { StoreInfo } from "@/hooks/use-store-info";
import { escapeHtml as e, formatDate, formatPhone, formatPrice, toNumber } from "@/lib/format";
import { orderNumber, type Order } from "@/lib/types";

/** Opens a printable invoice. Returns false if the browser blocked the window. */
export function printInvoice(order: Order, store: StoreInfo): boolean {
  const win = window.open("", "_blank");
  if (!win) return false;
  const number = orderNumber(order);
  const rows = (order.items || []).map((item) => `<tr>
    <td>${e(item.product_name || "Item")}</td><td class="r">${e(item.quantity)}</td>
    <td class="r">${e(formatPrice(item.price))}</td><td class="r">${e(formatPrice(toNumber(item.price) * toNumber(item.quantity)))}</td></tr>`).join("");
  const lines = (...values: (string | null | undefined)[]) => values.filter(Boolean).map((v) => e(v)).join("<br>");

  win.document.write(`<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Invoice ${e(number)}</title><style>
    body{font:14px/1.55 system-ui,-apple-system,"Segoe UI",sans-serif;color:#0e0e0e;max-width:760px;margin:0 auto;padding:40px 24px}
    header,.row{display:flex;justify-content:space-between;gap:32px}
    header{align-items:flex-start;border-bottom:2px solid #0e0e0e;padding-bottom:24px;margin-bottom:28px}
    .brand{display:flex;gap:14px}.brand img{width:56px;height:56px}
    h1{font-size:28px;margin:0;letter-spacing:-.03em}h2{font-size:13px;color:#5c5c5e;font-weight:500;margin:0 0 4px}
    .muted{color:#5c5c5e}.r{text-align:right;white-space:nowrap}strong{font-size:17px}
    table{width:100%;border-collapse:collapse;margin:32px 0}th{text-align:left;font-weight:500;color:#5c5c5e;border-bottom:1px solid #0e0e0e}
    th.r{text-align:right}th,td{padding:10px 8px 10px 0}td{border-bottom:1px solid #e3e3e3}
    tfoot td{border:0;font-size:18px;font-weight:700;padding-top:16px}footer{margin-top:48px;color:#5c5c5e;font-size:12px}
    @media print{body{padding:0}}
  </style></head><body>
    <header>
      <div class="brand"><img src="${e(new URL(badge, window.location.origin).href)}" alt=""><div><strong>${e(store.name)}</strong><div class="muted">${lines(store.address, formatPhone(store.phone), store.email)}</div></div></div>
      <div class="r"><h1>Invoice</h1><div>${e(number)}</div><div class="muted">${e(formatDate(order.created_at))}</div></div>
    </header>
    <div class="row">
      <div><h2>Billed to</h2>${lines(order.customer_name || "Customer", order.customer_email, order.customer_phone && formatPhone(order.customer_phone), order.shipping_address || order.customer_address)}</div>
      <div class="r"><h2>Payment</h2>Paid<br><span class="muted">${e(order.razorpay_payment_id || "")}</span></div>
    </div>
    <table><thead><tr><th>Item</th><th class="r">Qty</th><th class="r">Price</th><th class="r">Amount</th></tr></thead>
      <tbody>${rows}</tbody><tfoot><tr><td colspan="3" class="r">Total paid</td><td class="r">${e(formatPrice(order.amount))}</td></tr></tfoot></table>
    <footer>Goods returned must be in original condition and packaging. Warranty follows the manufacturer's terms. Subject to Jaipur jurisdiction.<br>Computer generated, no signature needed.</footer>
  </body></html>`);
  win.document.close();
  win.addEventListener("load", () => win.print());
  return true;
}
