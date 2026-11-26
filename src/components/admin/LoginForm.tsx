"use client";

import { useActionState, useState } from "react";
import { loginAction } from "@/server/actions/auth.actions";
import type { ActionState } from "@/lib/validations";
import { Field, Input } from "@/components/admin/fields";

export function LoginForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(loginAction, { ok: false });
  const [email, setEmail] = useState(""); // controlled: React resets uncontrolled fields after an action
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="next" value={next} />
      <Field label="Email" htmlFor="email" error={state.errors?.email}>
        <Input id="email" name="email" type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} error={state.errors?.email} />
      </Field>
      <Field label="Password" htmlFor="password" error={state.errors?.password}>
        <Input id="password" name="password" type="password" autoComplete="current-password" required error={state.errors?.password} />
      </Field>
      {state.message && (
        <p role="alert" className="text-sm font-medium text-pompeian">{state.message}</p>
      )}
      <button type="submit" disabled={pending} className="btn-primary w-full disabled:opacity-60">
        {pending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
