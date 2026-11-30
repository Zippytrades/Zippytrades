const styles: Record<string, string> = {
  PENDING_PAYMENT: "bg-slate-100 text-slate-600",
  REQUESTED: "bg-amber-100 text-amber-900",
  CONFIRMED: "bg-sky/25 text-ink",
  ON_THE_WAY: "bg-brand text-white",
  COMPLETED: "bg-emerald-100 text-emerald-800",
  DECLINED: "bg-red-100 text-red-800",
  CANCELLED: "bg-slate-100 text-slate-500",
};
const labels: Record<string, string> = {
  PENDING_PAYMENT: "Awaiting payment",
  REQUESTED: "Needs confirming",
  CONFIRMED: "Confirmed",
  ON_THE_WAY: "On the way",
  COMPLETED: "Completed",
  DECLINED: "Declined",
  CANCELLED: "Cancelled",
};

export function StatusBadge({ status }: { status: string }) {
  return <span className={`inline-block whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-bold ${styles[status]}`}>{labels[status] ?? status}</span>;
}
