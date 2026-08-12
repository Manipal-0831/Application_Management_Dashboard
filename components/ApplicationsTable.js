import Link from "next/link";
import StatusBadge from "./StatusBadge";

const COLUMNS = ["Applicant", "Institution", "Amount", "Status", "Applied On", ""];

function formatCurrency(amount) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export default function ApplicationsTable({ applications, loading, error, onRetry }) {
  if (error) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 p-12 text-center">
        <p className="font-medium text-rose-600">Unable to load applications.</p>
        <p className="text-sm text-slate-500">Please try again.</p>
        <button className="btn-secondary" onClick={onRetry}>
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
        <thead className="bg-slate-50">
          <tr>
            {COLUMNS.map((col) => (
              <th key={col} className="whitespace-nowrap px-4 py-3 font-medium text-slate-500">
                {col}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {loading &&
            Array.from({ length: 6 }).map((_, i) => (
              <tr key={`skeleton-${i}`}>
                {COLUMNS.map((_, j) => (
                  <td key={j} className="px-4 py-4">
                    <div className="h-4 w-full max-w-[120px] animate-pulse rounded bg-slate-200" />
                  </td>
                ))}
              </tr>
            ))}

          {!loading && applications.length === 0 && (
            <tr>
              <td colSpan={COLUMNS.length} className="px-4 py-12 text-center text-slate-500">
                No applications match your search or filter.
              </td>
            </tr>
          )}

          {!loading &&
            applications.map((app) => (
              <tr key={app.id} className="hover:bg-slate-50">
                <td className="whitespace-nowrap px-4 py-3">
                  <div className="font-medium text-slate-800">{app.applicantName}</div>
                  <div className="text-xs text-slate-500">{app.email}</div>
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-slate-600">{app.institution}</td>
                <td className="whitespace-nowrap px-4 py-3 text-slate-600">
                  {formatCurrency(app.requestedAmount)}
                </td>
                <td className="whitespace-nowrap px-4 py-3">
                  <StatusBadge status={app.status} />
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-slate-600">{formatDate(app.appliedAt)}</td>
                <td className="whitespace-nowrap px-4 py-3">
                  <Link
                    href={`/applications/${app.applicationCode}`}
                    className="font-medium text-brand-600 hover:underline"
                  >
                    View
                  </Link>
                </td>
              </tr>
            ))}
        </tbody>
      </table>
    </div>
  );
}
