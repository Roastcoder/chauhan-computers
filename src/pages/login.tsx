import { useState } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { useStoreInfo } from "@/hooks/use-store-info";
import { formatPhone, phoneDigits, PHONE_PATTERN, telHref } from "@/lib/format";
import { FormField } from "@/components/form-field";
import { Logo } from "@/components/Logo";
import { SEO } from "@/components/SEO";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import mark from "@/assets/logo-mark.png";

type Fields = { fullName: string; phone: string; email: string; password: string };

function PasswordInput(props: React.ComponentProps<typeof Input>) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <Input {...props} type={show ? "text" : "password"} className={`${props.className || ""} pr-14`} />
      <button type="button" onClick={() => setShow(!show)} aria-label={show ? "Hide password" : "Show password"} aria-pressed={show} className="absolute right-1 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground hover:text-foreground">
        {show ? <EyeOff className="h-5 w-5" aria-hidden="true" /> : <Eye className="h-5 w-5" aria-hidden="true" />}
      </button>
    </div>
  );
}

export default function Login() {
  const { signIn, signUp, user, role, loading } = useAuth();
  const location = useLocation();
  const store = useStoreInfo();
  const from = (location.state as { from?: string } | null)?.from;
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [form, setForm] = useState<Fields>({ fullName: "", phone: "", email: "", password: "" });
  const [errors, setErrors] = useState<Partial<Fields>>({});
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (loading) return <div className="min-h-screen bg-ink" role="status" aria-label="Loading" />;
  if (user && role) return <Navigate to={from || `/${role}`} replace />;

  const signup = mode === "signup";
  const field = (key: keyof Fields) => ({
    name: key,
    value: form[key],
    className: "h-14 md:h-14",
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
      setForm({ ...form, [key]: e.target.value });
      if (errors[key]) setErrors({ ...errors, [key]: undefined });
    },
  });

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const found: Partial<Fields> = {};
    if (signup && !form.fullName.trim()) found.fullName = "Enter your name.";
    if (signup && !PHONE_PATTERN.test(phoneDigits(form.phone))) found.phone = "Enter a 10 digit mobile number.";
    if (!/^\S+@\S+\.\S+$/.test(form.email)) found.email = "Enter an email like name@example.com.";
    if (!form.password) found.password = "Enter your password.";
    else if (signup && form.password.length < 6) found.password = "Use at least 6 characters.";
    setErrors(found);
    setError("");
    const first = Object.keys(found)[0];
    if (first) {
      (e.currentTarget.elements.namedItem(first) as HTMLElement | null)?.focus();
      return;
    }
    setSubmitting(true);
    if (signup) {
      const { error: err } = await signUp(form.email.trim(), form.password, form.fullName.trim(), "customer", phoneDigits(form.phone));
      if (err) {
        setError(err.message);
        setSubmitting(false);
        return;
      }
    }
    const { error: err } = await signIn(form.email.trim(), form.password);
    if (err) {
      setError(signup ? "Your account is ready. Sign in to continue." : err.message);
      setMode("login");
    }
    setSubmitting(false);
  };

  const switchMode = () => {
    setMode(signup ? "login" : "signup");
    setErrors({});
    setError("");
  };

  return (
    <div className="grid min-h-screen grid-rows-[auto_1fr] lg:grid-cols-2 lg:grid-rows-1">
      <SEO title={signup ? "Create an account" : "Sign in"} description="Sign in to your Chauhan Computers account." />
      <aside className="on-ink relative flex flex-col justify-between overflow-hidden bg-ink p-4 text-white sm:p-6 lg:p-10">
        <Link to="/" aria-label="Chauhan Computers, home" className="self-start rounded-full"><Logo /></Link>
        <img src={mark} alt="" className="pointer-events-none absolute left-1/2 top-1/2 hidden w-[115%] max-w-none -translate-x-1/2 -translate-y-1/2 opacity-10 lg:block" />
        <p className="display relative hidden max-w-[12ch] text-[clamp(3rem,6vw,6.5rem)] lg:block">Your orders and invoices, in one place</p>
        <p className="relative hidden text-lg text-ink-muted lg:block">Trouble signing in? Call <a href={telHref(store.phone)} className="text-white underline underline-offset-4">{formatPhone(store.phone)}</a></p>
      </aside>

      <main className="flex items-start justify-center bg-background px-4 py-10 sm:px-6 lg:items-center lg:p-10">
        <div className="w-full max-w-md">
          <h1 className="display text-5xl">{signup ? "Create an account" : "Sign in"}</h1>
          {from?.startsWith("/checkout") && <p className="mt-3 text-lg">Then we'll take you back to checkout. Your cart is saved.</p>}
          <form onSubmit={submit} noValidate className="mt-8 space-y-5">
            {error && <p role="alert" className="rounded-md bg-danger-soft p-4 font-medium text-danger">{error}</p>}
            {signup && (
              <>
                <FormField label="Full name" error={errors.fullName}><Input autoComplete="name" {...field("fullName")} /></FormField>
                <FormField label="Mobile number" error={errors.phone}><Input type="tel" inputMode="tel" autoComplete="tel-national" {...field("phone")} /></FormField>
              </>
            )}
            <FormField label="Email" error={errors.email}><Input type="email" inputMode="email" autoComplete="email" {...field("email")} /></FormField>
            <FormField label="Password" error={errors.password} hint={signup ? "At least 6 characters." : undefined}>
              <PasswordInput autoComplete={signup ? "new-password" : "current-password"} {...field("password")} />
            </FormField>
            <Button type="submit" size="lg" className="w-full" disabled={submitting}>{submitting ? "One moment" : signup ? "Create account" : "Sign in"}</Button>
          </form>
          <p className="mt-6 text-lg">
            {signup ? "Already have an account?" : "New here?"}{" "}
            <button type="button" onClick={switchMode} className="min-h-11 font-semibold underline underline-offset-4">{signup ? "Sign in" : "Create an account"}</button>
          </p>
          <p className="mt-2 text-muted-foreground lg:hidden">Trouble signing in? Call <a href={telHref(store.phone)} className="font-medium text-foreground underline underline-offset-4">{formatPhone(store.phone)}</a></p>
        </div>
      </main>
    </div>
  );
}
