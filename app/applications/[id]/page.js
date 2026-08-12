"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import StatusBadge from "@/components/StatusBadge";

const STATUS_OPTIONS = ["Pending", "Approved", "Rejected"];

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

export default function ApplicationDetailsPage() {
  const { id } = useParams();
  const router = useRouter();

  const [application, setApplication] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [notFound, setNotFound] = useState(false);

  const [pendingStatus, setPendingStatus] = useState("");
  const [updating, setUpdating] = useState(false);
  const [updateError, setUpdateError] = useState(null);
  const [updateSuccess, setUpdateSuccess] = useState(false);

  async function loadApplication() {
    setLoading(true);
    setError(null);
    setNotFound(false);
    try {
      const res = await fetch(`/api/applications/${id}`);
      const json = await res.json();
      if (res.status === 404) {
        setNotFound(true);
        return;
      }
      if (!res.ok) throw new Error(json.error || "Failed to load application");
      setApplication(json.data);
      setPendingStatus(json.data.status);
    } catch (e) {
      setError(e.message || "Unable to load application. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (id) loadApplication();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  async function handleUpdateStatus() {
    if (!application || pendingStatus === application.status) return;
    setUpdating(true);
    setUpdateError(null);
    setUpdateSuccess(false);
    try {
      const res = await fetch(`/api/applications/${id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: pendingStatus }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Unable to update status.");
      setApplication(json.data);
      setUpdateSuccess(true);
    } catch (e) {
      setUpdateError(e.message || "Unable to update status. Please try again.");
    } finally {
      setUpdating(false);
    }
  }

  if (loading) {
    return (
      <main className="flex flex-col gap-4">
        <div className="h-6 w-40 animate-pulse rounded bg-slate-200" />
        <div className="card h-64 animate-pulse" />
      </main>
    );
  }

  if (notFound) {
    return (
      <main className="flex flex-col items-center justify-center gap-3 py-24 text-center">
        <p className="text-lg font-medium text-slate-800">Application not found</p>
        <p className="text-sm text-slate-500">
          The application you're looking for doesn't exist or may have been removed.
        </p>
        <Link href="/" className="btn-primary mt-2">
          Back to dashboard
        </Link>
      </main>
    );
  }

  if (error) {
    return (
      <main className="flex flex-col items-center justify-center gap-3 py-24 text-center">
        <p className="font-medium text-rose-600">Unable to load application.</p>
        <p className="text-sm text-slate-500">Please try again.</p>
        <button className="btn-secondary" onClick={loadApplication}>
          Retry
        </button>
      </main>
    );
  }

  return (
    <main className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <button onClick={() => router.push("/")} className="text-sm text-slate-500 hover:text-slate-800">
            &larr; Back to dashboard
          </button>
          <h1 className="mt-1 text-2xl font-semibold text-slate-900">
            Application #{application.applicationCode}
          </h1>
        </div>
        <StatusBadge status={application.status} />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <section className="card p-5">
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">
            Applicant
          </h2>
          <dl className="space-y-2 text-sm">
            <Row label="Full Name" value={application.applicantName} />
            <Row label="Email" value={application.email} />
            <Row label="Phone" value={application.phone} />
            <Row label="City" value={application.city} />
          </dl>
        </section>

        <section className="card p-5">
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">
            Education
          </h2>
          <dl className="space-y-2 text-sm">
            <Row label="Institution" value={application.institution} />
            <Row label="Course" value={application.course} />
            <Row label="Graduation Year" value={application.graduationYear} />
          </dl>
        </section>

        <section className="card p-5">
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">
            Application
          </h2>
          <dl className="space-y-2 text-sm">
            <Row label="Requested Amount" value={formatCurrency(application.requestedAmount)} />
            <Row label="Status" value={<StatusBadge status={application.status} />} />
            <Row label="Applied On" value={formatDate(application.appliedAt)} />
          </dl>
        </section>
      </div>

      <section className="card p-5">
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">
          Update Status
        </h2>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <select
            value={pendingStatus}
            onChange={(e) => {
              setPendingStatus(e.target.value);
              setUpdateSuccess(false);
            }}
            className="input sm:w-52"
          >
            {STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <button
            className="btn-primary"
            onClick={handleUpdateStatus}
            disabled={updating || pendingStatus === application.status}
          >
            {updating ? "Saving..." : "Save Status"}
          </button>
          {updateSuccess && <span className="text-sm text-emerald-600">Status updated and saved.</span>}
          {updateError && <span className="text-sm text-rose-600">{updateError}</span>}
        </div>
        <p className="mt-2 text-xs text-slate-400">
          Changes persist immediately — refreshing the page will keep the updated status.
        </p>
      </section>
    </main>
  );
}

function Row({ label, value }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <dt className="text-slate-500">{label}</dt>
      <dd className="font-medium text-slate-800">{value}</dd>
    </div>
  );
}
