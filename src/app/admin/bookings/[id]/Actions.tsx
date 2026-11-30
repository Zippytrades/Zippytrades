"use client";

import Link from "next/link";
import { useActionState } from "react";
import { completeAction, confirmAction, declineAction, notesAction, onTheWayAction, type ActionResult } from "../../actions";

type B = { id: string; status: string; arrivalWindow: string; adminNotes: string; tradieId: string; preferredWindow: string; paymentStatus: string; amount: string };

const defaultWindow: Record<string, string> = { ASAP: "", MORNING: "8am to 10am", AFTERNOON: "12pm to 2pm", EVENING: "5pm to 7pm" };

export function Actions({ booking: b, tradies }: { booking: B; tradies: { id: string; name: string }[] }) {
  const [c, confirm, cp] = useActionState<ActionResult, FormData>(confirmAction, {});
  const [d, decline, dp] = useActionState<ActionResult, FormData>(declineAction, {});
  const [o, otw, op] = useActionState<ActionResult, FormData>(onTheWayAction, {});
  const [x, complete, xp] = useActionState<ActionResult, FormData>(completeAction, {});
  const [n, notes, np] = useActionState<ActionResult, FormData>(notesAction, {});

  return (
    <div className="space-y-4">
      {b.status === "REQUESTED" && (
        <form action={confirm} className="card space-y-4 border-forest p-6">
          <h3 className="text-lg font-bold">Confirm this job</h3>
          <input type="hidden" name="id" value={b.id} />
          <div>
            <label className="label" htmlFor="tradieId">Assign tradie</label>
            <select id="tradieId" name="tradieId" defaultValue={b.tradieId} className="input">
              <option value="">No one yet</option>
              {tradies.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
            </select>
            {tradies.length === 0 && <p className="mt-1 text-xs text-muted">No tradies yet. <Link href="/admin/tradies" className="text-deep">Add one</Link></p>}
          </div>
          <div>
            <label className="label" htmlFor="arrivalWindow">Arrival window</label>
            <input id="arrivalWindow" name="arrivalWindow" className="input" defaultValue={b.arrivalWindow || defaultWindow[b.preferredWindow]} placeholder="e.g. 12pm to 2pm" />
          </div>
          <p className="text-xs text-muted">
            {b.paymentStatus === "AUTHORISED" ? `This charges the ${b.amount} hold on the customer's card, ` : ""}
            texts and emails the customer, and texts the tradie the job details.
          </p>
          <button className="btn-primary w-full" disabled={cp}>{cp ? "Confirming..." : "Confirm & notify customer"}</button>
          <Msg r={c} />
        </form>
      )}

      {["CONFIRMED", "ON_THE_WAY"].includes(b.status) && (
        <form action={otw} className="card space-y-4 border-forest p-6">
          <h3 className="text-lg font-bold">Tradie on the way</h3>
          <input type="hidden" name="id" value={b.id} />
          <div>
            <label className="label" htmlFor="eta">ETA (minutes)</label>
            <input id="eta" name="eta" type="number" min={1} max={240} className="input" placeholder="e.g. 20" />
          </div>
          <button className="btn-primary w-full" disabled={op}>{op ? "Sending..." : b.status === "ON_THE_WAY" ? "Send updated ETA" : "Send \"on the way\" text"}</button>
          <Msg r={o} />
        </form>
      )}

      {["CONFIRMED", "ON_THE_WAY"].includes(b.status) && (
        <form action={complete} className="card p-6">
          <input type="hidden" name="id" value={b.id} />
          <button className="btn-ghost w-full" disabled={xp}>{xp ? "Saving..." : "Mark job complete"}</button>
          <Msg r={x} />
        </form>
      )}

      {["REQUESTED", "CONFIRMED"].includes(b.status) && (
        <form action={decline} className="card space-y-3 p-6">
          <h3 className="font-bold">Can&apos;t take it?</h3>
          <input type="hidden" name="id" value={b.id} />
          <textarea name="reason" rows={2} className="input text-sm" placeholder="Optional message to the customer, e.g. We're fully booked today." />
          <button className="btn-danger w-full" disabled={dp}>{dp ? "Declining..." : b.status === "CONFIRMED" ? "Cancel & refund" : "Decline & release hold"}</button>
          <Msg r={d} />
        </form>
      )}

      <form action={notes} className="card space-y-3 p-6">
        <h3 className="font-bold">Internal notes</h3>
        <input type="hidden" name="id" value={b.id} />
        <textarea name="adminNotes" rows={4} className="input text-sm" defaultValue={b.adminNotes} placeholder="Only visible to your team" />
        <button className="btn-ghost w-full" disabled={np}>Save notes</button>
        <Msg r={n} />
      </form>
    </div>
  );
}

function Msg({ r }: { r: ActionResult }) {
  if (r.error) return <p className="text-sm font-medium text-red-600">{r.error}</p>;
  if (r.ok) return <p className="text-sm font-medium text-emerald-700">{r.ok}</p>;
  return null;
}
