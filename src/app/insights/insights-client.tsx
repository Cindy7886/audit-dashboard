"use client";

import { useMemo } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

type Row = {
  clientName: string;
  yearEndMonth: number | null;
  framework: string;
  approxFee: number | null;
};

const MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// Fixed categorical order — never reassigned by value, only by series identity.
const CATEGORICAL = ["#2a78d6", "#1baf7a", "#eda100", "#008300", "#4a3aa7", "#e34948", "#e87ba4", "#eb6834"];

const CHART_TEXT = "#52514e";
const GRIDLINE = "#e1e0d9";

function fmtFee(n: number): string {
  return "$" + Math.round(n).toLocaleString("en-NZ");
}

export default function InsightsClient({ rows }: { rows: Row[] }) {
  const byMonth = useMemo(() => {
    const counts = new Array(12).fill(0);
    rows.forEach((r) => {
      if (r.yearEndMonth !== null) counts[r.yearEndMonth]++;
    });
    return MONTH_NAMES.map((name, i) => ({ month: name, count: counts[i] }));
  }, [rows]);

  const byFramework = useMemo(() => {
    const totals = new Map<string, number>();
    rows.forEach((r) => {
      totals.set(r.framework, (totals.get(r.framework) ?? 0) + (r.approxFee ?? 0));
    });
    return Array.from(totals.entries())
      .map(([framework, fee]) => ({ framework, fee }))
      .sort((a, b) => b.fee - a.fee);
  }, [rows]);

  const totalFee = byFramework.reduce((s, f) => s + f.fee, 0);

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="bg-white border border-gray-200 rounded-lg p-4">
        <h2 className="text-sm font-semibold text-gray-900 mb-1">Engagements by year end month</h2>
        <p className="text-xs text-gray-500 mb-4">How client year-ends are spread across the year</p>
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={byMonth} margin={{ top: 4, right: 8, left: -16, bottom: 0 }}>
            <CartesianGrid vertical={false} stroke={GRIDLINE} />
            <XAxis dataKey="month" tick={{ fontSize: 12, fill: CHART_TEXT }} axisLine={{ stroke: GRIDLINE }} tickLine={false} />
            <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: CHART_TEXT }} axisLine={false} tickLine={false} />
            <Tooltip
              formatter={(value) => {
                const n = Number(value);
                return [`${n} engagement${n === 1 ? "" : "s"}`, "Count"];
              }}
              contentStyle={{ fontSize: 13, borderRadius: 8, border: "0.5px solid #e1e0d9" }}
            />
            <Bar dataKey="count" fill={CATEGORICAL[0]} radius={[4, 4, 0, 0]} maxBarSize={36} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="bg-white border border-gray-200 rounded-lg p-4">
        <h2 className="text-sm font-semibold text-gray-900 mb-1">Revenue by reporting framework</h2>
        <p className="text-xs text-gray-500 mb-4">Total approx. fees of {fmtFee(totalFee)} by framework</p>
        <ResponsiveContainer width="100%" height={280}>
          <PieChart>
            <Pie
              data={byFramework}
              dataKey="fee"
              nameKey="framework"
              cx="50%"
              cy="50%"
              outerRadius={100}
              label={({ name, value }) =>
                totalFee > 0 ? `${name} ${Math.round((Number(value) / totalFee) * 100)}%` : name
              }
              labelLine={false}
            >
              {byFramework.map((_, i) => (
                <Cell key={i} fill={CATEGORICAL[i % CATEGORICAL.length]} />
              ))}
            </Pie>
            <Tooltip formatter={(value) => fmtFee(Number(value))} contentStyle={{ fontSize: 13, borderRadius: 8, border: "0.5px solid #e1e0d9" }} />
            <Legend wrapperStyle={{ fontSize: 12, color: CHART_TEXT }} />
          </PieChart>
        </ResponsiveContainer>
      </div>

      <div className="bg-white border border-gray-200 rounded-lg p-4 lg:col-span-2 overflow-x-auto">
        <h2 className="text-sm font-semibold text-gray-900 mb-3">Revenue by framework — table</h2>
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-gray-500 border-b border-gray-200">
              <th className="py-1.5 font-medium">Framework</th>
              <th className="py-1.5 font-medium">Total approx. fee</th>
              <th className="py-1.5 font-medium">Share</th>
            </tr>
          </thead>
          <tbody>
            {byFramework.map((f) => (
              <tr key={f.framework} className="border-b border-gray-100 last:border-0">
                <td className="py-1.5 text-gray-900">{f.framework}</td>
                <td className="py-1.5 text-gray-600">{fmtFee(f.fee)}</td>
                <td className="py-1.5 text-gray-600">{totalFee > 0 ? Math.round((f.fee / totalFee) * 100) : 0}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
