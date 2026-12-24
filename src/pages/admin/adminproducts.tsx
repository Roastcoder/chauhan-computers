import { useRef, useState } from "react";
import { ImagePlus, Loader2, Package, Pencil, Plus, Trash2, X } from "lucide-react";
import { FormField } from "@/components/form-field";
import { DataTable } from "@/components/panel/DataTable";
import { useImageUpload } from "@/components/panel/ImageField";
import { Confirm, EmptyState, FilterPills, FormSheet, IconButton, PageHeader, Panel, QueryView, SearchInput, SelectField, SwitchRow, Toolbar } from "@/components/panel/ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { useAction, useApi, useLowStockLimit } from "@/hooks/use-panel";
import { api } from "@/integrations/supabase/client";
import { categoryLabel } from "@/lib/catalog";
import { accessorySubtypes } from "@/lib/data";
import { formatPrice, toNumber } from "@/lib/format";
import type { ProductRow } from "@/lib/types";
import { cn } from "@/lib/utils";

const MAIN = ["dell-laptop", "hp-laptop", "lenovo-laptop", "macbook", "cpu-desktop", "printers"];
const BADGES = ["Popular", "New Arrival", "Best Seller", "Limited Offer", "Trending", "Refurbished"];
const REFRESH = ["products", "public-products"];
const categoryOptions = (
  <>
    {MAIN.map((slug) => <option key={slug} value={slug}>{categoryLabel(slug)}</option>)}
    <optgroup label="Accessories">{accessorySubtypes.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}</optgroup>
  </>
);

/** The API replaces the whole product on every save, so a partial change has to carry the rest. */
function saveProduct(product: ProductRow, changes: Partial<ProductRow>) {
  const { name, category, brand, price, description, images, specs, stock_quantity, is_active } = { ...product, ...changes };
  return api.put(`/products/${product.id}`, { name, category, brand, price, description, images, specs, stock_quantity, is_active });
}

export default function AdminProducts() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [filter, setFilter] = useState("all");
  const [editing, setEditing] = useState<ProductRow | "new" | null>(null);
  const query = useApi<ProductRow[]>("products", "/products/all");
  const limit = useLowStockLimit();
  const products = query.data || [];
  const update = useAction<{ product: ProductRow; changes: Partial<ProductRow> }>({ run: ({ product, changes }) => saveProduct(product, changes), refresh: REFRESH, success: "Product updated" });
  const remove = useAction<string>({ run: (id) => api.delete(`/products/${id}`), refresh: REFRESH, success: "Product deleted" });

  const stock = (p: ProductRow) => toNumber(p.stock_quantity);
  const filters: { value: string; label: string; match: (p: ProductRow) => boolean }[] = [
    { value: "all", label: "All", match: () => true },
    { value: "low", label: "Running low", match: (p) => stock(p) > 0 && stock(p) <= limit },
    { value: "out", label: "Out of stock", match: (p) => stock(p) <= 0 },
    { value: "hidden", label: "Hidden", match: (p) => !p.is_active },
  ];
  const term = search.trim().toLowerCase();
  const found = products.filter((p) => (!category || p.category === category) && (!term || [p.name, p.brand].some((v) => v?.toLowerCase().includes(term))));
  const rows = found.filter(filters.find((f) => f.value === filter)!.match);

  return (
    <>
      <PageHeader title="Products" intro="Click a price or stock number to change it right here."><Button onClick={() => setEditing("new")}><Plus /> Add product</Button></PageHeader>
      <Toolbar>
        <SearchInput value={search} onChange={setSearch} label="Search name or brand" />
        <SelectField aria-label="Category" wrapClassName="w-full sm:w-56" value={category} onChange={(e) => setCategory(e.target.value)}><option value="">All categories</option>{categoryOptions}</SelectField>
        <FilterPills label="Filter by stock" value={filter} onChange={setFilter} options={filters.map((f) => ({ value: f.value, label: f.label, count: query.data ? found.filter(f.match).length : undefined }))} />
      </Toolbar>
      <Panel flush>
        <QueryView queries={[query]} rows={6}>
          {rows.length ? (
            <DataTable label="Products" rows={rows} rowKey={(p) => p.id} onOpen={setEditing} columns={[
              { header: "Product", cell: (p) => (
                <span className="flex items-center gap-3">
                  {p.images?.[0] ? <img src={p.images[0]} alt="" loading="lazy" className="h-12 w-12 shrink-0 rounded-sm bg-canvas object-contain" />
                    : <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-sm bg-canvas"><Package className="h-5 w-5 text-muted-foreground" aria-hidden="true" /></span>}
                  <span>{p.name}</span>
                </span>
              ) },
              { header: "Category", cell: (p) => categoryLabel(p.category) },
              { header: "Price", right: true, cell: (p) => <NumberCell label={`Price of ${p.name}`} value={toNumber(p.price)} min={1} format={formatPrice} onSave={(price) => update.mutate({ product: p, changes: { price } })} /> },
              { header: "Stock", right: true, cell: (p) => (
                <NumberCell label={`Stock of ${p.name}`} value={stock(p)} min={0} whole format={(n) => (n <= 0 ? "Out of stock" : String(n))}
                  className={stock(p) <= 0 ? "text-danger" : stock(p) <= limit ? "text-warning" : ""} onSave={(stock_quantity) => update.mutate({ product: p, changes: { stock_quantity } })} />
              ) },
              { header: "On website", cell: (p) => <Switch aria-label={`Show ${p.name} on the website`} checked={p.is_active} disabled={update.isPending} onCheckedChange={(is_active) => update.mutate({ product: p, changes: { is_active } })} /> },
            ]} actions={(p) => (
              <>
                <IconButton icon={Pencil} label={`Edit ${p.name}`} onClick={() => setEditing(p)} />
                <Confirm title={`Delete ${p.name}?`} text="It disappears from the shop and can't be brought back. To take it off the website for now, switch it off instead." onConfirm={() => remove.mutate(p.id)}>
                  <IconButton icon={Trash2} label={`Delete ${p.name}`} danger />
                </Confirm>
              </>
            )} />
          ) : <EmptyState icon={Package} title={products.length ? "No products match" : "No products yet"} text={products.length ? "Try another search or filter." : "Add your first one and it goes live on the shop."} />}
        </QueryView>
      </Panel>
      {editing && <ProductForm key={editing === "new" ? "new" : editing.id} product={editing === "new" ? null : editing} onClose={() => setEditing(null)} />}
    </>
  );
}

function NumberCell({ label, value, min, whole, format, onSave, className }: {
  label: string; value: number; min: number; whole?: boolean; format: (n: number) => string; onSave: (n: number) => void; className?: string;
}) {
  const [draft, setDraft] = useState<string | null>(null);
  const cancelled = useRef(false);
  const finish = () => {
    const next = Number(draft);
    const valid = !cancelled.current && draft?.trim() && Number.isFinite(next) && next >= min && (!whole || Number.isInteger(next));
    if (valid && next !== value) onSave(next);
    setDraft(null);
  };
  if (draft == null) {
    return (
      <button type="button" aria-label={`${label}: ${format(value)}. Change`} onClick={() => { cancelled.current = false; setDraft(String(value)); }}
        className={cn("min-h-11 rounded-sm px-2 font-medium tabular-nums underline decoration-dotted decoration-foreground/40 underline-offset-4 hover:bg-accent lg:min-h-9", className)}>
        {format(value)}
      </button>
    );
  }
  return (
    <Input autoFocus type="number" min={min} step={whole ? 1 : "any"} aria-label={label} value={draft} onChange={(e) => setDraft(e.target.value)} onFocus={(e) => e.target.select()} onBlur={finish}
      onKeyDown={(e) => { if (e.key === "Enter") e.currentTarget.blur(); if (e.key === "Escape") { cancelled.current = true; e.currentTarget.blur(); } }} className="ml-auto w-28 text-right" />
  );
}

function ProductForm({ product, onClose }: { product: ProductRow | null; onClose: () => void }) {
  const file = useRef<HTMLInputElement>(null);
  const [images, setImages] = useState<string[]>(product?.images || []);
  const [active, setActive] = useState(product?.is_active !== false);
  const [form, setForm] = useState({
    name: product?.name || "", category: product?.category || "dell-laptop", brand: product?.brand || "",
    price: product ? String(toNumber(product.price)) : "", was: product?.specs?.originalPrice ? String(product.specs.originalPrice) : "",
    stock: product ? String(toNumber(product.stock_quantity)) : "1", badge: product?.specs?.badge || "",
    description: product?.description || "", specs: (product?.specs?.list || []).join("\n"),
  });
  const [errors, setErrors] = useState<Partial<typeof form>>({});
  const set = (key: keyof typeof form) => (e: { target: { value: string } }) => { setForm((f) => ({ ...f, [key]: e.target.value })); setErrors((x) => ({ ...x, [key]: undefined })); };
  const { uploading, upload } = useImageUpload((urls) => setImages((list) => [...list, ...urls]));

  const save = useAction({
    run: async () => {
      const payload = {
        name: form.name.trim(), category: form.category, brand: form.brand.trim(), price: Number(form.price), description: form.description.trim(),
        stock_quantity: Number(form.stock), images, is_active: active,
        specs: { ...product?.specs, list: form.specs.split("\n").map((s) => s.trim()).filter(Boolean), badge: form.badge || undefined, originalPrice: form.was ? Number(form.was) : undefined },
      };
      if (product) return api.put(`/products/${product.id}`, payload);
      const created = (await api.post("/products", payload)) as ProductRow;
      // New products always start visible, so hiding one takes a second call.
      if (!active) await saveProduct(created, { ...payload });
      return created;
    },
    refresh: REFRESH, success: product ? "Product saved" : "Product added", onDone: onClose,
  });

  const submit = () => {
    const next: typeof errors = {};
    if (!form.name.trim()) next.name = "Enter a product name.";
    if (!(Number(form.price) > 0)) next.price = "Enter a price above 0.";
    if (form.was && !(Number(form.was) > Number(form.price))) next.was = "This should be higher than the price.";
    if (!/^\d+$/.test(form.stock.trim())) next.stock = "Enter a whole number.";
    setErrors(next);
    if (!Object.keys(next).length) save.mutate();
  };

  return (
    <FormSheet open wide onClose={onClose} title={product ? "Edit product" : "Add a product"} text={product?.name} pending={save.isPending || uploading} submitLabel={product ? "Save product" : "Add product"} onSubmit={submit}>
      <div>
        <p className="mb-2 text-sm font-medium">Photos</p>
        <div className="flex flex-wrap gap-2">
          {images.map((url, i) => (
            <div key={url + i} className="relative">
              <img src={url} alt={`Photo ${i + 1}`} className="h-24 w-24 rounded-md border bg-canvas object-contain" />
              <button type="button" aria-label={`Remove photo ${i + 1}`} onClick={() => setImages((list) => list.filter((_, j) => j !== i))} className="absolute -right-2 -top-2 flex h-8 w-8 items-center justify-center rounded-full bg-ink text-white"><X className="h-4 w-4" /></button>
              {i > 0 && <button type="button" onClick={() => setImages((list) => [url, ...list.filter((_, j) => j !== i)])} className="mt-1 block w-24 py-1 text-center text-xs font-medium underline underline-offset-2">Make first</button>}
            </div>
          ))}
          <button type="button" disabled={uploading} onClick={() => file.current?.click()} className="flex h-24 w-24 flex-col items-center justify-center gap-1 rounded-md border border-dashed border-input text-sm font-medium hover:bg-canvas">
            {uploading ? <Loader2 className="h-5 w-5 animate-spin" /> : <ImagePlus className="h-5 w-5" />}{uploading ? "Uploading" : "Add"}
          </button>
        </div>
        <p className="mt-2 text-sm text-muted-foreground">The first photo is the one shoppers see in lists.</p>
        <input ref={file} type="file" accept="image/*" multiple className="hidden" aria-label="Upload photos" onChange={(e) => { upload(e.target.files); e.target.value = ""; }} />
      </div>
      <FormField label="Product name" error={errors.name}><Input value={form.name} onChange={set("name")} /></FormField>
      <div className="grid gap-5 sm:grid-cols-2">
        <FormField label="Category"><SelectField value={form.category} onChange={set("category")}>
          {!MAIN.includes(form.category) && !accessorySubtypes.some((s) => s.value === form.category) && <option value={form.category}>{categoryLabel(form.category)}</option>}
          {categoryOptions}
        </SelectField></FormField>
        <FormField label="Brand" optional><Input value={form.brand} onChange={set("brand")} /></FormField>
        <FormField label="Price (₹)" error={errors.price}><Input type="number" inputMode="decimal" min={0} step="any" value={form.price} onChange={set("price")} /></FormField>
        <FormField label="Price before discount (₹)" optional error={errors.was}><Input type="number" inputMode="decimal" min={0} step="any" value={form.was} onChange={set("was")} /></FormField>
        <FormField label="Stock" error={errors.stock}><Input type="number" inputMode="numeric" min={0} value={form.stock} onChange={set("stock")} /></FormField>
        <FormField label="Label on the photo"><SelectField value={form.badge} onChange={set("badge")}>
          <option value="">None</option>{[...new Set([...BADGES, form.badge])].filter(Boolean).map((b) => <option key={b} value={b}>{b}</option>)}
        </SelectField></FormField>
      </div>
      <FormField label="Key specs" optional hint="One per line, for example “8GB DDR4”."><Textarea rows={4} value={form.specs} onChange={set("specs")} /></FormField>
      <FormField label="Description" optional><Textarea rows={5} value={form.description} onChange={set("description")} /></FormField>
      <SwitchRow label="Show on the website" text="Switch off to keep it here without selling it." checked={active} onChange={setActive} />
    </FormSheet>
  );
}
