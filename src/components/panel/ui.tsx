import { forwardRef, useState, type ComponentPropsWithoutRef, type FormEvent, type ReactNode } from "react";
import { Link } from "react-router-dom";
import type { UseQueryResult } from "@tanstack/react-query";
import { ArrowRight, ChevronDown, Loader2, Search, type LucideIcon } from "lucide-react";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { Switch } from "@/components/ui/switch";
import { errorMessage, humanize } from "@/lib/format";
import { cn } from "@/lib/utils";

export function PageHeader({ title, intro, children }: { title: string; intro?: ReactNode; children?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4 lg:mb-8">
      <div className="min-w-0">
        <h1 className="text-3xl font-semibold leading-tight lg:text-4xl">{title}</h1>
        {intro && <p className="mt-1.5 max-w-[65ch] text-muted-foreground">{intro}</p>}
      </div>
      {children && <div className="flex flex-wrap gap-2">{children}</div>}
    </div>
  );
}

export function StatTile({ label, value, note, icon: Icon, to }: { label: string; value: ReactNode; note?: ReactNode; icon?: LucideIcon; to?: string }) {
  const body = (
    <>
      <div className="flex items-start justify-between gap-2">
        <p className="text-sm text-muted-foreground">{label}</p>
        {Icon && <Icon className="h-[18px] w-[18px] shrink-0 text-muted-foreground" strokeWidth={1.75} aria-hidden="true" />}
      </div>
      <p className="mt-3 break-words font-display text-2xl font-semibold tracking-tight sm:text-3xl">{value}</p>
      {note && <p className="mt-1 text-sm text-muted-foreground">{note}</p>}
    </>
  );
  const box = "card block p-4 sm:p-5";
  return to ? <Link to={to} className={cn(box, "transition-colors hover:border-foreground/30")}>{body}</Link> : <div className={box}>{body}</div>;
}

export function StatGrid({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("mb-4 grid grid-cols-2 gap-3 lg:mb-6 lg:grid-cols-4 lg:gap-4", className)}>{children}</div>;
}

/** White card with an optional heading row. */
export function Panel({ title, intro, link, action, flush, className, children }: {
  title?: string; intro?: ReactNode; link?: { label: string; path: string }; action?: ReactNode; flush?: boolean; className?: string; children: ReactNode;
}) {
  return (
    <section className={cn("card overflow-hidden", className)}>
      {title && (
        <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2 px-5 pt-5">
          <div>
            <h2 className="text-lg font-semibold leading-snug">{title}</h2>
            {intro && <p className="mt-0.5 max-w-[65ch] text-sm text-muted-foreground">{intro}</p>}
          </div>
          {link && (
            <Link to={link.path} className="inline-flex items-center gap-1 text-sm font-semibold underline-offset-4 hover:underline">
              {link.label} <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          )}
          {action}
        </div>
      )}
      <div className={flush ? cn(title && "pt-3") : "p-5"}>{children}</div>
    </section>
  );
}

type Tone = "ink" | "neutral" | "success" | "warning" | "danger";
const TONES: Record<Tone, string> = {
  ink: "bg-ink text-white",
  neutral: "bg-muted text-foreground",
  success: "bg-success-soft text-success",
  warning: "bg-warning-soft text-warning",
  danger: "bg-danger-soft text-danger",
};
const STATUS: Record<string, [Tone, string?]> = {
  paid: ["success"], delivered: ["success"], converted: ["success"], answered: ["success"], active: ["success"], published: ["success"], visible: ["success"],
  created: ["warning", "Not paid"], pending: ["warning"], callback: ["warning", "Call back"], busy: ["warning"], interested: ["warning"],
  failed: ["danger", "Payment failed"], cancelled: ["danger"], wrong_number: ["danger"],
  new: ["ink"], meta: ["neutral", "Meta ads"], google: ["neutral", "Google ads"], whatsapp: ["neutral", "WhatsApp"],
};

export function statusLabel(status: string): string {
  return STATUS[status]?.[1] || humanize(status);
}

export function StatusBadge({ status, label }: { status: string; label?: string }) {
  const tone = STATUS[status]?.[0] || "neutral";
  return <span className={cn("inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold", TONES[tone])}>{label || statusLabel(status)}</span>;
}

export function SearchInput({ value, onChange, label }: { value: string; onChange: (v: string) => void; label: string }) {
  return (
    <div className="relative min-w-0 flex-1 basis-60">
      <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
      <Input type="search" value={value} onChange={(e) => onChange(e.target.value)} placeholder={label} aria-label={label} className="pl-10" />
    </div>
  );
}

export const SelectField = forwardRef<HTMLSelectElement, ComponentPropsWithoutRef<"select"> & { wrapClassName?: string }>(
  ({ className, wrapClassName, children, ...props }, ref) => (
    <span className={cn("relative block", wrapClassName)}>
      <select ref={ref} {...props}
        className={cn("h-11 w-full appearance-none truncate rounded-md border border-input bg-background pl-3 pr-9 text-base disabled:opacity-50 md:h-10 md:text-sm", className)}>
        {children}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
    </span>
  ),
);
SelectField.displayName = "SelectField";

export function Toolbar({ children }: { children: ReactNode }) {
  return <div className="mb-4 flex flex-wrap items-center gap-2">{children}</div>;
}

export function FilterPills({ value, onChange, options, label }: {
  value: string; onChange: (v: string) => void; label: string; options: { value: string; label: string; count?: number }[];
}) {
  return (
    <div role="group" aria-label={label} className="no-scrollbar -mx-4 flex gap-1.5 overflow-x-auto px-4 py-1 lg:mx-0 lg:flex-wrap lg:px-0">
      {options.map((o) => (
        <button key={o.value} type="button" aria-pressed={value === o.value} onClick={() => onChange(o.value)}
          className={cn("inline-flex h-11 shrink-0 items-center gap-1.5 rounded-full border px-4 text-sm font-medium lg:h-9",
            value === o.value ? "border-ink bg-ink text-white" : "border-border bg-background hover:border-foreground/40")}>
          {o.label}
          {o.count != null && <span className={cn("tabular-nums", value === o.value ? "text-ink-muted" : "text-muted-foreground")}>{o.count}</span>}
        </button>
      ))}
    </div>
  );
}

export function EmptyState({ icon: Icon, title, text, children }: { icon?: LucideIcon; title: string; text?: ReactNode; children?: ReactNode }) {
  return (
    <div className="flex flex-col items-center px-6 py-12 text-center">
      {Icon && <Icon className="mb-4 h-8 w-8 text-muted-foreground" strokeWidth={1.5} aria-hidden="true" />}
      <p className="font-display text-lg font-semibold">{title}</p>
      {text && <p className="mt-1 max-w-[46ch] text-sm text-muted-foreground">{text}</p>}
      {children && <div className="mt-5 flex flex-wrap justify-center gap-2">{children}</div>}
    </div>
  );
}

/** Loading and error states for one or more queries; children render once all have data. */
export function QueryView({ queries, children, rows = 4 }: { queries: Pick<UseQueryResult, "isPending" | "isError" | "error" | "refetch">[]; children: ReactNode; rows?: number }) {
  const failed = queries.filter((q) => q.isError);
  if (failed.length) {
    return (
      <EmptyState title="This didn't load" text={errorMessage(failed[0].error)}>
        <Button variant="outline" onClick={() => failed.forEach((q) => q.refetch())}>Try again</Button>
      </EmptyState>
    );
  }
  if (queries.some((q) => q.isPending)) {
    return (
      <div role="status" className="space-y-3 p-5">
        <span className="sr-only">Loading</span>
        {Array.from({ length: rows }, (_, i) => <div key={i} className="h-10 animate-pulse rounded-md bg-muted" />)}
      </div>
    );
  }
  return <>{children}</>;
}

/** Any button that needs a second yes. Pass the trigger as children. */
export function Confirm({ title, text, action = "Delete", onConfirm, children }: { title: string; text: ReactNode; action?: string; onConfirm: () => void; children: ReactNode }) {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>{children}</AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{text}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction className={buttonVariants({ variant: "destructive" })} onClick={onConfirm}>{action}</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export const IconButton = forwardRef<HTMLButtonElement, ComponentPropsWithoutRef<"button"> & { icon: LucideIcon; label: string; danger?: boolean }>(
  ({ icon: Icon, label, danger, className, ...props }, ref) => (
    <button ref={ref} type="button" aria-label={label} title={label} {...props}
      className={cn("flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-muted-foreground disabled:opacity-40 lg:h-9 lg:w-9",
        danger ? "hover:bg-danger-soft hover:text-danger" : "hover:bg-accent hover:text-foreground", className)}>
      <Icon className="h-[18px] w-[18px]" strokeWidth={1.75} aria-hidden="true" />
    </button>
  ),
);
IconButton.displayName = "IconButton";

export function SwitchRow({ label, text, checked, onChange, disabled }: { label: string; text?: ReactNode; checked: boolean; onChange: (v: boolean) => void; disabled?: boolean }) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-4 py-3">
      <span>
        <span className="block text-sm font-medium">{label}</span>
        {text && <span className="block text-sm text-muted-foreground">{text}</span>}
      </span>
      <Switch checked={checked} onCheckedChange={onChange} disabled={disabled} aria-label={label} />
    </label>
  );
}

export function SaveButton({ pending, children = "Save", ...props }: ComponentPropsWithoutRef<typeof Button> & { pending?: boolean }) {
  return (
    <Button type="submit" disabled={pending || props.disabled} {...props}>
      {pending && <Loader2 className="animate-spin" aria-hidden="true" />}
      {pending ? "Saving" : children}
    </Button>
  );
}

/** Side sheet: heading, scrolling body, and a footer that stays put. */
export function SideSheet({ open, onClose, title, text, footer, wide, children }: {
  open: boolean; onClose: () => void; title: string; text?: ReactNode; footer?: ReactNode; wide?: boolean; children: ReactNode;
}) {
  return (
    <Sheet open={open} onOpenChange={(o) => !o && onClose()}>
      <SheetContent className={cn("flex w-full flex-col gap-0 p-0", wide ? "sm:max-w-2xl" : "sm:max-w-lg")}>
        <div className="border-b px-5 py-4 pr-14 sm:px-6">
          <SheetTitle className="font-display text-xl">{title}</SheetTitle>
          <SheetDescription className={text ? "mt-0.5" : "sr-only"}>{text || title}</SheetDescription>
        </div>
        <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6">{children}</div>
        {footer && <div className="safe-area-bottom border-t"><div className="flex justify-end gap-2 px-5 py-3 sm:px-6">{footer}</div></div>}
      </SheetContent>
    </Sheet>
  );
}

let formCount = 0;

export function FormSheet({ onSubmit, pending, submitLabel = "Save", children, ...sheet }: Omit<Parameters<typeof SideSheet>[0], "footer"> & {
  onSubmit: () => void; pending?: boolean; submitLabel?: string;
}) {
  const [id] = useState(() => `panel-form-${++formCount}`);
  const submit = (e: FormEvent) => { e.preventDefault(); if (!pending) onSubmit(); };
  return (
    <SideSheet {...sheet}
      footer={<><Button type="button" variant="ghost" onClick={sheet.onClose}>Cancel</Button><SaveButton form={id} pending={pending}>{submitLabel}</SaveButton></>}>
      <form id={id} onSubmit={submit} className="space-y-5" noValidate>{children}</form>
    </SideSheet>
  );
}

export function Facts({ items }: { items: [string, ReactNode][] }) {
  return (
    <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
      {items.map(([label, value]) => (
        <div key={label} className="min-w-0">
          <dt className="text-sm text-muted-foreground">{label}</dt>
          <dd className="break-words text-sm font-medium">{value || "Not given"}</dd>
        </div>
      ))}
    </dl>
  );
}
