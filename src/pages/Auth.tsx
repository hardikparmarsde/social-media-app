import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Link, useNavigate } from "react-router";
import { toast } from "sonner";
import { api, ApiError } from "../lib/api";
import { useSession } from "../lib/queries";
import type { Me } from "../lib/types";
import { GoogleButton, googleEnabled } from "../components/GoogleButton";
import { Logo } from "../components/Logo";
import { safeNext } from "../lib/next";
import { Button, Field, Input } from "../components/ui";

const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email"),
  password: z.string().min(1, "Enter your password"),
});
const signupSchema = z.object({
  name: z.string().trim().min(1, "Enter your name").max(60),
  email: z.string().trim().email("Enter a valid email"),
  password: z.string().min(8, "Use at least 8 characters"),
});

function Shell({ title, subtitle, children, footer }: { title: string; subtitle: string; children: React.ReactNode; footer: React.ReactNode }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      <div className="relative hidden overflow-hidden p-12 text-white lg:flex lg:flex-col brand-gradient">
        <div className="absolute -top-24 -right-24 size-96 rounded-full bg-white/10 blur-3xl" />
        <div className="relative [&_span]:text-white">
          <Logo />
        </div>
        <div className="relative mt-auto max-w-md">
          <h2 className="text-4xl leading-tight font-bold">Share what you're building. Follow the people who inspire you.</h2>
          <p className="mt-4 text-lg text-white/80">Posts, photos, threaded comments and a feed of the people you follow.</p>
        </div>
      </div>
      <div className="flex flex-col items-center justify-center px-5 py-12">
        <div className="w-full max-w-sm">
          <div className="mb-8 lg:hidden">
            <Logo />
          </div>
          <h1 className="text-2xl font-bold">{title}</h1>
          <p className="mt-1 text-muted">{subtitle}</p>
          <div className="mt-8">{children}</div>
          <p className="mt-8 text-center text-sm text-muted">{footer}</p>
          <p className="mt-4 text-center text-xs text-muted">
            By continuing you agree to the <Link to="/terms" className="underline hover:text-[var(--text)]">terms</Link> and{" "}
            <Link to="/privacy" className="underline hover:text-[var(--text)]">privacy policy</Link>.
          </p>
        </div>
      </div>
    </div>
  );
}

function Divider() {
  return (
    <div className="my-6 flex items-center gap-3 text-xs tracking-wide text-muted uppercase">
      <span className="h-px flex-1 bg-[var(--border)]" />
      or
      <span className="h-px flex-1 bg-[var(--border)]" />
    </div>
  );
}

function useFinish() {
  const navigate = useNavigate();
  return (user: Me) => {
    if (user.needsOnboarding) navigate("/onboarding", { replace: true });
    else {
      toast.success(`Welcome back, ${user.name.split(" ")[0]}`);
      navigate(safeNext(), { replace: true });
    }
  };
}

export function Login() {
  const session = useSession();
  const finish = useFinish();
  const form = useForm({ resolver: zodResolver(loginSchema), defaultValues: { email: "", password: "" } });
  const { errors, isSubmitting } = form.formState;
  const onSubmit = form.handleSubmit(async (values) => {
    try {
      const { user } = await api.post<{ user: Me }>("/auth/login", values);
      session.signedIn(user);
      finish(user);
    } catch (e) {
      form.setError("root", { message: e instanceof ApiError ? e.message : "Sign-in failed" });
    }
  });
  return (
    <Shell title="Welcome back" subtitle="Sign in to your LinkSphere account." footer={<>New here? <Link to={`/signup${location.search}`} className="font-medium text-brand-600 hover:underline dark:text-brand-400">Create an account</Link></>}>
      {googleEnabled && (
        <>
          <GoogleButton onSignedIn={finish} text="signin_with" />
          <Divider />
        </>
      )}
      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        <Field label="Email" htmlFor="email" error={errors.email?.message}>
          <Input id="email" type="email" autoComplete="email" aria-invalid={!!errors.email} {...form.register("email")} />
        </Field>
        <Field label="Password" htmlFor="password" error={errors.password?.message}>
          <Input id="password" type="password" autoComplete="current-password" aria-invalid={!!errors.password} {...form.register("password")} />
        </Field>
        {errors.root && (
          <p role="alert" className="rounded-xl bg-red-500/10 px-3 py-2 text-sm text-red-600 dark:text-red-400">
            {errors.root.message}
          </p>
        )}
        <Button type="submit" size="lg" className="w-full" loading={isSubmitting}>
          Sign in
        </Button>
      </form>
      <button
        type="button"
        onClick={() => {
          form.setValue("email", "demo@linksphere.dev");
          form.setValue("password", "demo-password");
          void onSubmit();
        }}
        className="mt-4 w-full text-center text-sm text-muted hover:text-[var(--text)] hover:underline"
      >
        Just looking? Try the demo account
      </button>
    </Shell>
  );
}

export function Signup() {
  const session = useSession();
  const finish = useFinish();
  const form = useForm({ resolver: zodResolver(signupSchema), defaultValues: { name: "", email: "", password: "" } });
  const { errors, isSubmitting } = form.formState;
  const onSubmit = form.handleSubmit(async (values) => {
    try {
      const { user } = await api.post<{ user: Me }>("/auth/signup", values);
      session.signedIn(user);
      finish(user);
    } catch (e) {
      if (e instanceof ApiError) {
        for (const [field, message] of Object.entries(e.fields)) form.setError(field as "email", { message });
        if (!Object.keys(e.fields).length) form.setError("root", { message: e.message });
      } else form.setError("root", { message: "Sign-up failed" });
    }
  });
  return (
    <Shell title="Create your account" subtitle="It takes less than a minute." footer={<>Already have an account? <Link to={`/login${location.search}`} className="font-medium text-brand-600 hover:underline dark:text-brand-400">Sign in</Link></>}>
      {googleEnabled && (
        <>
          <GoogleButton onSignedIn={finish} text="signup_with" />
          <Divider />
        </>
      )}
      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        <Field label="Name" htmlFor="name" error={errors.name?.message}>
          <Input id="name" autoComplete="name" aria-invalid={!!errors.name} {...form.register("name")} />
        </Field>
        <Field label="Email" htmlFor="email" error={errors.email?.message}>
          <Input id="email" type="email" autoComplete="email" aria-invalid={!!errors.email} {...form.register("email")} />
        </Field>
        <Field label="Password" htmlFor="password" error={errors.password?.message} hint="At least 8 characters.">
          <Input id="password" type="password" autoComplete="new-password" aria-invalid={!!errors.password} {...form.register("password")} />
        </Field>
        {errors.root && (
          <p role="alert" className="rounded-xl bg-red-500/10 px-3 py-2 text-sm text-red-600 dark:text-red-400">
            {errors.root.message}
          </p>
        )}
        <Button type="submit" size="lg" className="w-full" loading={isSubmitting}>
          Create account
        </Button>
      </form>
    </Shell>
  );
}
