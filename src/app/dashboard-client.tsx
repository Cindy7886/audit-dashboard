"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { STAGE_LABELS, type Stage } from "@/lib/constants";

type Row = {
  id: string;
  clientName: string;
  yearEndDate: string | null;
  framework: string;
  engagementType: string;
  approxFee: number | null;
  clearanceDeadline: string | null;
  planningMonth: string | null;
  staffAssigned: string | null;
  billed: boolean;
  stage: Stage;
  overdue: boolean;
};

function fmtDate(s: string | null): string {
  if (!s) return "–";
  return new Date(s).toLocaleDateString("en-NZ", { day: "2-digit", month: "short", year: "numeric" });
}

function fmtFee(n: number | null): string {
  if (n === null || n === undefined) return "–";
  return "$" + Math.round(n).toLocaleString("en-NZ");
}

const STAGE_STYLES: Record<Stage, string> = {
  planning: "bg-gray-100 text-gray-700",
  commencement: "bg-blue-100 text-blue-800",
  completion: "bg-amber-100 text-amber-800",
  done: "bg-green-100 text-green-800",
};

type SortColumn = "clientName" | "yearEndDate" | "framework" | "engagementType" | "approxFee" | "clearanceDeadline" | "staffAssigned" | "stage" | "billed";

const SORT_COLUMNS: { key: SortColumn; label: string }[] = [
  { key: "clientName", label: "Client" },
  { key: "yearEndDate", label: "Year end" },
  { key: "framework", label: "Framework" },
  { key: "engagementType", label: "Type" },
  { key: "approxFee", label: "Fee" },
  { key: "clearanceDeadline", label: "Deadline" },
  { key: "staffAssigned", label: "Staff" },
  { key: "stage", label: "Stage" },
  { key: "billed", label: "Billed" },
];

function compareValues(a: Row, b: Row, col: SortColumn): number {
  switch (col) {
    case "approxFee":
      return (a.approxFee ?? -Infinity) - (b.approxFee ?? -Infinity);
    case "yearEndDate":
    case "clearanceDeadline": {
      const av = a[col] ? new Date(a[col] as string).getTime() : -Infinity;
      const bv = b[col] ? new Date(b[col] as string).getTime() : -Infinity;
      return av - bv;
    }
    case "billed":
      return Number(a.billed) - Number(b.billed);
    default: {
      const av = (a[col] as string) ?? "";
      const bv = (b[col] as string) ?? "";
      return av.localeCompare(bv);
    }
  }
}

export default function DashboardClient({ rows }: { rows: Row[] }) {
  const [search, setSearch] = useState("");
  const [staffFilter, setStaffFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [stageFilter, setStageFilter] = useState<"all" | Stage>("all");
  const [billingFilter, setBillingFilter] = useState<"all" | "billed" | "unbilled">("all");
  const [sortColumn, setSortColumn] = useState<SortColumn>("clientName");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");

  function toggleSort(col: SortColumn) {
    if (sortColumn === col) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortColumn(col);
      setSortDir("asc");
    }
  }

  const staffOptions = useMemo(() => {
    const set = new Set<string>();
    rows.forEach((r) => {
      (r.staffAssigned || "").split("/").map((s) => s.trim()).filter(Boolean).forEach((s) => set.add(s));
    });
    return Array.from(set).sort();
  }, [rows]);

  const typeOptions = useMemo(() => {
    const set = new Set<string>();
    rows.forEach((r) => set.add(r.engagementType));
    return Array.from(set).sort();
  }, [rows]);

  const filtered = rows.filter((r) => {
    if (staffFilter !== "all" && !(r.staffAssigned || "").toLowerCase().includes(staffFilter.toLowerCase())) return false;
    if (typeFilter !== "all" && r.engagementType !== typeFilter) return false;
    if (stageFilter !== "all" && r.stage !== stageFilter) return false;
    if (billingFilter === "billed" && !r.billed) return false;
    if (billingFilter === "unbilled" && r.billed) return false;
    if (search && !r.clientName.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const isFiltered =
    staffFilter !== "all" || typeFilter !== "all" || stageFilter !== "all" || billingFilter !== "all" || search !== "";
  const stats = {
    total: filtered.length,
    doneCount: filtered.filter((r) => r.stage === "done").length,
    overdueCount: filtered.filter((r) => r.overdue).length,
    feeTotal: filtered.reduce((s, r) => s + (r.approxFee ?? 0), 0),
    outstandingFeeTotal: filtered.filter((r) => !r.billed).reduce((s, r) => s + (r.approxFee ?? 0), 0),
  };

  const sorted = [...filtered].sort((a, b) => {
    const cmp = compareValues(a, b, sortColumn);
    return sortDir === "asc" ? cmp : -cmp;
  });

  return (
    <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div>
          <h1 className="text-lg font-semibold text-gray-900">Engagements</h1>
          <p className="text-sm text-gray-500">
            {rows.length} total · shared live data
            {isFiltered && ` · showing ${stats.total} filtered`}
          </p>
        </div>
        <Link
          href="/engagements/new"
          className="h-9 px-4 inline-flex items-center rounded-md bg-gray-900 text-white text-sm font-medium hover:bg-gray-800"
        >
          + New engagement
        </Link>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 mb-6">
        <StatCard label={isFiltered ? "Engagements (filtered)" : "Total engagements"} value={String(stats.total)} />
        <StatCard label="Completed" value={String(stats.doneCount)} />
        <StatCard label="Overdue" value={String(stats.overdueCount)} tone={stats.overdueCount > 0 ? "danger" : undefined} />
        <StatCard label={isFiltered ? "Fees (filtered)" : "Total approx. fees"} value={fmtFee(stats.feeTotal)} />
        <StatCard
          label="Outstanding (not billed)"
          value={fmtFee(stats.outstandingFeeTotal)}
          tone={stats.outstandingFeeTotal > 0 ? "danger" : undefined}
        />
      </div>

      <div className="flex flex-wrap gap-2 mb-4">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search client…"
          className="h-9 rounded-md border border-gray-300 px-3 text-sm w-56 bg-white"
        />
        <select value={staffFilter} onChange={(e) => setStaffFilter(e.target.value)} className="h-9 rounded-md border border-gray-300 px-2 text-sm bg-white">
          <option value="all">All staff</option>
          {staffOptions.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
        <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} className="h-9 rounded-md border border-gray-300 px-2 text-sm bg-white">
          <option value="all">All types</option>
          {typeOptions.map((t) => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>
        <select
          value={stageFilter}
          onChange={(e) => setStageFilter(e.target.value as "all" | Stage)}
          className="h-9 rounded-md border border-gray-300 px-2 text-sm bg-white"
        >
          <option value="all">All stages</option>
          {(Object.keys(STAGE_LABELS) as Stage[]).map((s) => (
            <option key={s} value={s}>{STAGE_LABELS[s]}</option>
          ))}
        </select>
        <select
          value={billingFilter}
          onChange={(e) => setBillingFilter(e.target.value as "all" | "billed" | "unbilled")}
          className="h-9 rounded-md border border-gray-300 px-2 text-sm bg-white"
        >
          <option value="all">All billing</option>
          <option value="billed">Billed</option>
          <option value="unbilled">Not billed</option>
        </select>
      </div>

      <div className="border border-gray-200 rounded-lg overflow-hidden bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr className="text-left text-gray-500">
                {SORT_COLUMNS.map(({ key, label }) => (
                  <th key={key} className="px-3 py-2 font-medium">
                    <button
                      type="button"
                      onClick={() => toggleSort(key)}
                      className="inline-flex items-center gap-1 hover:text-gray-900"
                    >
                      {label}
                      {sortColumn === key && <span>{sortDir === "asc" ? "▲" : "▼"}</span>}
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {sorted.map((r) => (
                <tr key={r.id} className="border-b border-gray-100 last:border-0 hover:bg-gray-50">
                  <td className="px-3 py-2">
                    <Link href={`/engagements/${r.id}`} className="text-gray-900 font-medium hover:underline">
                      {r.clientName}
                    </Link>
                  </td>
                  <td className="px-3 py-2 text-gray-600 whitespace-nowrap">{fmtDate(r.yearEndDate)}</td>
                  <td className="px-3 py-2 text-gray-600 whitespace-nowrap">{r.framework}</td>
                  <td className="px-3 py-2 text-gray-600">{r.engagementType}</td>
                  <td className="px-3 py-2 text-gray-600 whitespace-nowrap">{fmtFee(r.approxFee)}</td>
                  <td className="px-3 py-2 whitespace-nowrap">
                    <span className={r.overdue ? "text-red-600 font-medium" : "text-gray-600"}>
                      {fmtDate(r.clearanceDeadline)}
                    </span>
                  </td>
                  <td className="px-3 py-2 text-gray-600 whitespace-nowrap">{r.staffAssigned || "–"}</td>
                  <td className="px-3 py-2 whitespace-nowrap">
                    <StageBadge stage={r.stage} overdue={r.overdue} />
                  </td>
                  <td className="px-3 py-2 whitespace-nowrap">
                    {r.billed ? (
                      <span className="px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-800">Billed</span>
                    ) : (
                      <span className="px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-600">Not billed</span>
                    )}
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={9} className="px-3 py-8 text-center text-gray-400">
                    No engagements match these filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, tone }: { label: string; value: string; tone?: "danger" }) {
  return (
    <div className="rounded-lg border border-gray-200 bg-white p-3">
      <div className={`text-xl font-semibold ${tone === "danger" ? "text-red-600" : "text-gray-900"}`}>{value}</div>
      <div className="text-xs text-gray-500">{label}</div>
    </div>
  );
}

function StageBadge({ stage, overdue }: { stage: Stage; overdue: boolean }) {
  return (
    <span className="inline-flex gap-1 items-center">
      <span className={`px-2 py-0.5 rounded text-xs font-medium ${STAGE_STYLES[stage]}`}>{STAGE_LABELS[stage]}</span>
      {overdue && <span className="px-2 py-0.5 rounded text-xs font-medium bg-red-100 text-red-700">Overdue</span>}
    </span>
  );
}
