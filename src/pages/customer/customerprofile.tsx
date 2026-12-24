import { useState, type FormEvent } from "react";
import { FormField } from "@/components/form-field";
import { PageHeader, Panel, SaveButton } from "@/components/panel/ui";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useAction } from "@/hooks/use-panel";
import { api } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { PHONE_PATTERN, phoneDigits } from "@/lib/format";

export default function CustomerProfile() {
  const { profile, refresh } = useAuth();
  const [form, setForm] = useState({
    full_name: profile?.full_name || "",
    phone: profile?.phone || "",
    email: profile?.email || "",
    address: profile?.address || "",
  });
  const [errors, setErrors] = useState<Partial<typeof form>>({});
  const save = useAction({ run: () => api.put(`/users/${profile!.id}`, form), success: "Profile saved", onDone: () => { refresh().catch(() => undefined); } });
  const set = (key: keyof typeof form) => (e: { target: { value: string } }) => {
    setForm((f) => ({ ...f, [key]: e.target.value }));
    setErrors((x) => ({ ...x, [key]: undefined }));
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const next: typeof errors = {};
    if (!form.full_name.trim()) next.full_name = "Enter your name.";
    if (form.phone.trim() && !PHONE_PATTERN.test(phoneDigits(form.phone))) next.phone = "Enter a 10-digit mobile number.";
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) next.email = "Enter a valid email address.";
    setErrors(next);
    if (!Object.keys(next).length) save.mutate();
  };

  return (
    <>
      <PageHeader title="Profile" intro="We use these details to fill in checkout and to reach you about an order." />
      <Panel className="max-w-3xl">
        <form onSubmit={submit} noValidate className="grid gap-5 sm:grid-cols-2">
          <FormField label="Full name" error={errors.full_name}><Input autoComplete="name" value={form.full_name} onChange={set("full_name")} /></FormField>
          <FormField label="Mobile number" error={errors.phone}><Input type="tel" autoComplete="tel" value={form.phone} onChange={set("phone")} /></FormField>
          <FormField label="Email" hint="You sign in with this address." error={errors.email} className="sm:col-span-2"><Input type="email" autoComplete="email" value={form.email} onChange={set("email")} /></FormField>
          <FormField label="Address" optional className="sm:col-span-2"><Textarea rows={3} autoComplete="street-address" value={form.address} onChange={set("address")} /></FormField>
          <div className="sm:col-span-2"><SaveButton pending={save.isPending}>Save changes</SaveButton></div>
        </form>
      </Panel>
    </>
  );
}
