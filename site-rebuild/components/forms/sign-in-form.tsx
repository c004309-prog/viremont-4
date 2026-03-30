"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function SignInForm({ callbackUrl = "/dashboard" }: { callbackUrl?: string }) {
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(formData: FormData) {
    setError(null);
    setIsSubmitting(true);
    const email = String(formData.get("email") || "");
    const password = String(formData.get("password") || "");

    const result = await signIn("credentials", {
      email,
      password,
      redirect: false,
      callbackUrl
    });

    if (!result || result.error) {
      setError("Invalid email or password.");
      setIsSubmitting(false);
      return;
    }

    window.location.assign(result.url || callbackUrl);
  }

  return (
    <form
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        void handleSubmit(new FormData(event.currentTarget));
      }}
    >
      <div className="space-y-2">
        <label className="text-[11px] uppercase tracking-[0.24em] text-slate-500">Email</label>
        <Input name="email" placeholder="ava@firm.com" type="email" required />
      </div>
      <div className="space-y-2">
        <label className="text-[11px] uppercase tracking-[0.24em] text-slate-500">Password</label>
        <Input name="password" placeholder="Your password" type="password" required />
      </div>
      {error ? <p className="rounded-lg border border-rose-500/20 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">{error}</p> : null}
      <Button type="submit" className="w-full" disabled={isSubmitting}>
        {isSubmitting ? "Authenticating..." : "Enter workspace"}
      </Button>
    </form>
  );
}
