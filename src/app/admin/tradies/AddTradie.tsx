"use client";

import { useActionState, useRef } from "react";
import { addTradie, type ActionResult } from "../actions";

export function AddTradie({ trades }: { trades: { slug: string; name: string }[] }) {
  const ref = useRef<HTMLFormElement>(null);
  const [s, action, pending] = useActionState<ActionResult, FormData>(async (prev, fd) => {
    const r = await addTradie(prev, fd);
    if (r.ok) ref.current?.reset();
    return r;
  }, {});
  return (
    <form ref={ref} action={action} className="card h-fit space-y-4 p-6">
      <h2 className="text-lg font-bold">Add a tradie</h2>
      <div><label className="label" htmlFor="name">Name</label><input id="name" name="name" className="input" /></div>
      <div><label className="label" htmlFor="phone">Mobile</label><input id="phone" name="phone" className="input" placeholder="04xx xxx xxx" /></div>
      <div><label className="label" htmlFor="email">Email (optional)</label><input id="email" name="email" type="email" className="input" /></div>
      <fieldset>
        <legend className="label">Trades</legend>
        <div className="flex flex-wrap gap-3">
          {trades.map((t) => (
            <label key={t.slug} className="flex items-center gap-2 text-sm">
              <input type="checkbox" name="tradeSlugs" value={t.slug} defaultChecked={t.slug === "electrical"} className="accent-forest" /> {t.name}
            </label>
          ))}
        </div>
      </fieldset>
      <button className="btn-primary w-full" disabled={pending}>Add tradie</button>
      {s.error && <p className="text-sm text-red-600">{s.error}</p>}
      {s.ok && <p className="text-sm text-emerald-700">{s.ok}</p>}
    </form>
  );
}
