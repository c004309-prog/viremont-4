"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function SignUpForm() {
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isStudentCandidate, setIsStudentCandidate] = useState(false);
  const [isConfirmingStudent, setIsConfirmingStudent] = useState(false);

  async function handleSubmit(formData: FormData) {
    setError(null);
    setIsSubmitting(true);
    setIsStudentCandidate(false);

    const name = String(formData.get("name") || "").trim();
    const email = String(formData.get("email") || "").trim().toLowerCase();
    const password = String(formData.get("password") || "");
    const confirmPassword = String(formData.get("confirmPassword") || "");

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      setIsSubmitting(false);
      return;
    }

    const response = await fetch("/api/auth/register", {
      method: "POST",
      body: JSON.stringify({ name, email, password }),
      headers: { "Content-Type": "application/json" }
    });

    if (!response.ok) {
      const payload = (await response.json()) as { error?: string };
      setError(payload.error || "Unable to create account.");
      setIsSubmitting(false);
      return;
    }

    const payload = (await response.json()) as { isStudentCandidate?: boolean };
    const result = await signIn("credentials", {
      email,
      password,
      redirect: false,
      callbackUrl: "/dashboard"
    });

    if (!result || result.error) {
      window.location.assign("/login?registered=1");
      return;
    }

    if (payload.isStudentCandidate) {
      setIsStudentCandidate(true);
      setIsSubmitting(false);
      return;
    }

    window.location.assign(result.url || "/dashboard");
  }

  async function handleStudentConfirmation(isStudent: boolean) {
    setError(null);
    setIsConfirmingStudent(true);

    try {
      const response = await fetch("/api/auth/student-status", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isStudent })
      });

      if (!response.ok) {
        const payload = (await response.json()) as { error?: string };
        setError(payload.error || "Unable to confirm student status.");
        setIsConfirmingStudent(false);
        return;
      }

      window.location.assign(isStudent ? "/dashboard/billing?student=eligible" : "/dashboard");
    } catch {
      setError("Unable to confirm student status.");
      setIsConfirmingStudent(false);
    }
  }

  return (
    <>
      <form
        className="space-y-4"
        onSubmit={(event) => {
          event.preventDefault();
          void handleSubmit(new FormData(event.currentTarget));
        }}
      >
        <div className="space-y-2">
          <label className="text-[11px] uppercase tracking-[0.24em] text-slate-500">Full name</label>
          <Input name="name" placeholder="Ava Morgan" required />
        </div>
        <div className="space-y-2">
          <label className="text-[11px] uppercase tracking-[0.24em] text-slate-500">Email</label>
          <Input name="email" placeholder="ava@firm.com" type="email" required />
        </div>
        <div className="space-y-2">
          <label className="text-[11px] uppercase tracking-[0.24em] text-slate-500">Password</label>
          <Input name="password" placeholder="Minimum 8 characters" type="password" required />
        </div>
        <div className="space-y-2">
          <label className="text-[11px] uppercase tracking-[0.24em] text-slate-500">Confirm password</label>
          <Input name="confirmPassword" placeholder="Repeat your password" type="password" required />
        </div>
        {error ? <p className="rounded-lg border border-rose-500/20 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">{error}</p> : null}
        <Button type="submit" className="w-full" disabled={isSubmitting || isConfirmingStudent}>
          {isSubmitting ? "Opening workspace..." : "Create secure account"}
        </Button>
        <p className="text-xs leading-6 text-slate-500">
          Account creation drops you directly into the platform. Passwords are hashed server-side before storage.
        </p>
      </form>

      {isStudentCandidate ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#020814]/80 px-6 backdrop-blur-md">
          <div className="w-full max-w-lg rounded-xl border border-gold/20 bg-[linear-gradient(180deg,rgba(12,18,28,0.98),rgba(8,12,18,0.98))] p-8 shadow-[0_30px_90px_rgba(0,0,0,0.45)]">
            <p className="text-[11px] uppercase tracking-[0.24em] text-gold">Student confirmation</p>
            <h2 className="mt-4 text-3xl font-semibold leading-tight text-white">We noticed you used a school email. Are you a student?</h2>
            <p className="mt-4 text-sm leading-7 text-slate-300">
              We do not auto-assign student access. This only helps us suggest the student plan at GBP 5.99 per month and keeps the decision in your hands.
            </p>
            {error ? <p className="mt-4 rounded-lg border border-rose-500/20 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">{error}</p> : null}
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <Button
                type="button"
                className="w-full"
                disabled={isConfirmingStudent}
                onClick={() => {
                  void handleStudentConfirmation(true);
                }}
              >
                {isConfirmingStudent ? "Saving..." : "Yes, I am a student"}
              </Button>
              <Button
                type="button"
                variant="secondary"
                className="w-full"
                disabled={isConfirmingStudent}
                onClick={() => {
                  void handleStudentConfirmation(false);
                }}
              >
                No, I am not
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
