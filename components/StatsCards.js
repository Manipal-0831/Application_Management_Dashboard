const CARDS = [
  { key: "total", label: "Total Applications", accent: "text-slate-900" },
  { key: "pending", label: "Pending", accent: "text-amber-600" },
  { key: "approved", label: "Approved", accent: "text-emerald-600" },
  { key: "rejected", label: "Rejected", accent: "text-rose-600" },
];

export default function StatsCards({ stats, loading }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
      {CARDS.map((c) => (
        <div key={c.key} className="card p-4">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{c.label}</p>
          <p className={`mt-2 text-2xl font-semibold ${c.accent}`}>
            {loading ? (
              <span className="inline-block h-7 w-12 animate-pulse rounded bg-slate-200 align-middle" />
            ) : (
              stats?.[c.key] ?? 0
            )}
          </p>
        </div>
      ))}
    </div>
  );
}
