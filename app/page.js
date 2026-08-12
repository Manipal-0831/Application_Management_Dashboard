"use client";

import { useEffect, useState } from "react";
import StatsCards from "@/components/StatsCards";
import FilterBar from "@/components/FilterBar";
import ApplicationsTable from "@/components/ApplicationsTable";
import Pagination from "@/components/Pagination";

const PAGE_SIZE = 8;

export default function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [statsLoading, setStatsLoading] = useState(true);

  const [applications, setApplications] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0, pageSize: PAGE_SIZE });
  const [tableLoading, setTableLoading] = useState(true);
  const [tableError, setTableError] = useState(false);

  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);

  // Debounce the search box so we don't hit the API on every keystroke.
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput);
      setPage(1);
    }, 350);
    return () => clearTimeout(timer);
  }, [searchInput]);

  async function loadStats() {
    setStatsLoading(true);
    try {
      const res = await fetch("/api/applications/stats");
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to load stats");
      setStats(json.data);
    } catch {
      setStats(null);
    } finally {
      setStatsLoading(false);
    }
  }

  async function loadApplications() {
    setTableLoading(true);
    setTableError(false);
    try {
      const params = new URLSearchParams({
        search,
        status,
        sort,
        page: String(page),
        pageSize: String(PAGE_SIZE),
      });
      const res = await fetch(`/api/applications?${params.toString()}`);
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to load applications");
      setApplications(json.data);
      setPagination(json.pagination);
    } catch {
      setTableError(true);
      setApplications([]);
    } finally {
      setTableLoading(false);
    }
  }

  useEffect(() => {
    loadStats();
  }, []);

  useEffect(() => {
    loadApplications();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, status, sort, page]);

  // Refresh stats whenever the underlying data may have changed (status update elsewhere).
  useEffect(() => {
    const onFocus = () => loadStats();
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, []);

  return (
    <main className="flex flex-col gap-6">
      <header>
        <h1 className="text-2xl font-semibold text-slate-900">Application Management Dashboard</h1>
        <p className="mt-1 text-sm text-slate-500">
          Review, search, filter, and process customer applications.
        </p>
      </header>

      <StatsCards stats={stats} loading={statsLoading} />

      <section className="card">
        <FilterBar
          search={searchInput}
          onSearchChange={setSearchInput}
          status={status}
          onStatusChange={(v) => {
            setStatus(v);
            setPage(1);
          }}
          sort={sort}
          onSortChange={(v) => {
            setSort(v);
            setPage(1);
          }}
        />

        <ApplicationsTable
          applications={applications}
          loading={tableLoading}
          error={tableError}
          onRetry={loadApplications}
        />

        {!tableError && (
          <Pagination
            page={pagination.page}
            totalPages={pagination.totalPages}
            total={pagination.total}
            pageSize={pagination.pageSize}
            onPageChange={setPage}
          />
        )}
      </section>
    </main>
  );
}
