import { useState } from "react";
import { MapPin } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/integrations/supabase/client";
import { errorMessage, formatPhone, telHref, whatsappHref } from "@/lib/format";
import { useStoreInfo } from "@/hooks/use-store-info";
import { WhatsAppIcon } from "@/components/icons";
import { FormField } from "@/components/form-field";
import { Chapter } from "@/components/store/layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

const EMPTY = { name: "", email: "", subject: "", message: "" };

function validate(f: typeof EMPTY) {
  const e: Partial<typeof EMPTY> = {};
  if (!f.name.trim()) e.name = "Enter your name.";
  if (!/^\S+@\S+\.\S+$/.test(f.email)) e.email = "Enter an email like name@example.com.";
  if (!f.message.trim()) e.message = "Tell us what you need.";
  return e;
}

interface Props {
  title?: string;
  heading?: "h1" | "h2";
  subject?: string;
}

export function ContactSection({ title = "Come by, or ask us", heading: Heading = "h2", subject = "" }: Props) {
  const store = useStoreInfo();
  const [form, setForm] = useState({ ...EMPTY, subject });
  const [errors, setErrors] = useState<Partial<typeof EMPTY>>({});
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const set = (key: keyof typeof EMPTY) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm({ ...form, [key]: e.target.value });
    if (errors[key]) setErrors({ ...errors, [key]: undefined });
  };

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const found = validate(form);
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) {
      (e.currentTarget.elements.namedItem(first) as HTMLElement | null)?.focus();
      return;
    }
    setSending(true);
    try {
      await api.post("/contact-messages", { ...form, subject: form.subject.trim() || "Website enquiry" });
      setSent(true);
      setForm(EMPTY);
    } catch (err) {
      toast.error("Message not sent", { description: errorMessage(err) });
    } finally {
      setSending(false);
    }
  };

  return (
    <Chapter tone="canvas" id="contact">
      <Heading className="display text-[clamp(2.75rem,8vw,7.5rem)]" data-reveal>{title}</Heading>
      <div className="mt-10 grid gap-12 lg:mt-14 lg:grid-cols-12 lg:gap-6">
        <div className="lg:col-span-5" data-reveal>
          <a href={telHref(store.phone)} className="inline-block font-display text-4xl font-semibold tabular-nums tracking-tight underline-offset-8 hover:underline lg:text-5xl">{formatPhone(store.phone)}</a>
          {store.phone2 && <p className="mt-3 text-xl"><a href={telHref(store.phone2)} className="inline-flex min-h-11 items-center tabular-nums underline-offset-4 hover:underline">{formatPhone(store.phone2)}</a></p>}
          <p className="mt-6 max-w-[32ch] text-xl leading-relaxed">{store.address}</p>
          <p className="mt-2 text-xl">{store.hours}</p>
          {store.phone3 && <p className="mt-4 text-base">Customer support: <a href={telHref(store.phone3)} className="font-medium underline underline-offset-4">{formatPhone(store.phone3)}</a></p>}
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild variant="whatsapp" size="lg">
              <a href={whatsappHref(store.whatsapp, "Hi, I'd like to ask about a product.")} target="_blank" rel="noopener noreferrer"><WhatsAppIcon /> WhatsApp</a>
            </Button>
            <Button asChild variant="outline" size="lg">
              <a href={store.directionsHref} target="_blank" rel="noopener noreferrer"><MapPin aria-hidden="true" /> Directions</a>
            </Button>
          </div>
        </div>

        <div className="lg:col-span-6 lg:col-start-7" data-reveal>
          {sent ? (
            <div role="status" className="card p-8">
              <h3 className="text-3xl font-semibold">Message sent</h3>
              <p className="mt-2 text-lg">We'll reply by email. If it's urgent, call us.</p>
              <Button variant="outline" className="mt-6" onClick={() => setSent(false)}>Send another</Button>
            </div>
          ) : (
            <form onSubmit={submit} noValidate className="grid gap-5 sm:grid-cols-2">
              <FormField label="Your name" error={errors.name}><Input name="name" autoComplete="name" className="h-14 bg-card md:h-14" value={form.name} onChange={set("name")} /></FormField>
              <FormField label="Your email" error={errors.email}><Input name="email" type="email" inputMode="email" autoComplete="email" className="h-14 bg-card md:h-14" value={form.email} onChange={set("email")} /></FormField>
              <FormField label="Subject" optional className="sm:col-span-2"><Input name="subject" className="h-14 bg-card md:h-14" value={form.subject} onChange={set("subject")} /></FormField>
              <FormField label="What do you need?" error={errors.message} className="sm:col-span-2"><Textarea name="message" rows={5} className="bg-card" value={form.message} onChange={set("message")} /></FormField>
              <Button type="submit" size="lg" disabled={sending} className="justify-self-start">{sending ? "Sending" : "Send message"}</Button>
            </form>
          )}
        </div>
      </div>
      <iframe src={store.mapSrc} title={`Map to ${store.name}`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen
        className="mt-14 h-[320px] w-full rounded-lg border-0 bg-brand-soft lg:h-[420px]" />
    </Chapter>
  );
}
