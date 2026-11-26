export function StatusBadge({ status }: { status: string }) {
  const cls: Record<string, string> = {
    PUBLISHED: "bg-green-100 text-green-800",
    DRAFT: "bg-stone-200 text-stone-700",
    SCHEDULED: "bg-amber-100 text-amber-800",
    ARCHIVED: "bg-stone-100 text-stone-500",
  };
  return <span className={`rounded px-1.5 py-0.5 text-[0.7rem] font-semibold ${cls[status] ?? ""}`}>{status.toLowerCase()}</span>;
}
