"use client";

import { useActionState } from "react";
import { Logo } from "@/components/Logo";
import { login, type ActionResult } from "../actions";

export default function Login() {
  const [state, action, pending] = useActionState<ActionResult, FormData>(login, {});
  return (
    <div className="grid min-h-screen place-items-center p-5">
      <form action={action} className="card w-full max-w-sm p-8">
        <div className="pt-3 text-center"><Logo className="text-[28px]" /></div>
        <h1 className="mt-6 text-xl font-bold">Dashboard login</h1>
        <label className="label mt-5" htmlFor="password">Password</label>
        <input id="password" name="password" type="password" className="input" autoFocus required />
        {state.error && <p className="mt-2 text-sm text-red-600">{state.error}</p>}
        <button className="btn-primary mt-5 w-full" disabled={pending}>{pending ? "Checking..." : "Log in"}</button>
      </form>
    </div>
  );
}
