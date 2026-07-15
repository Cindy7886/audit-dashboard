import Link from "next/link";
import { prisma } from "@/lib/prisma";

const ACTION_STYLES: Record<string, string> = {
  CREATED: "bg-blue-100 text-blue-800",
  UPDATED: "bg-amber-100 text-amber-800",
  DELETED: "bg-red-100 text-red-700",
};

function fmtDateTime(d: Date): string {
  return d.toLocaleString("en-NZ", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default async function ActivityPage() {
  const logs = await prisma.activityLog.findMany({
    orderBy: { createdAt: "desc" },
    take: 300,
  });

  return (
    <div className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-6">
      <div className="mb-4">
        <Link href="/" className="text-sm text-gray-500 hover:text-gray-900">
          ← Back to dashboard
        </Link>
        <h1 className="text-lg font-semibold text-gray-900 mt-1">Activity log</h1>
        <p className="text-sm text-gray-500">Who created, edited, or deleted each engagement</p>
      </div>

      <div className="border border-gray-200 rounded-lg overflow-hidden bg-white divide-y divide-gray-100">
        {logs.map((log) => (
          <div key={log.id} className="px-4 py-3 flex items-start gap-3">
            <span className={`shrink-0 px-2 py-0.5 rounded text-xs font-medium mt-0.5 ${ACTION_STYLES[log.action] ?? "bg-gray-100 text-gray-700"}`}>
              {log.action}
            </span>
            <div className="min-w-0 flex-1">
              <div className="text-sm text-gray-900">
                <span className="font-medium">{log.staffName}</span>{" "}
                {log.action === "CREATED" && "created"}
                {log.action === "UPDATED" && "updated"}
                {log.action === "DELETED" && "deleted"}{" "}
                {log.engagementId ? (
                  <Link href={`/engagements/${log.engagementId}`} className="font-medium hover:underline">
                    {log.clientName}
                  </Link>
                ) : (
                  <span className="font-medium">{log.clientName}</span>
                )}
              </div>
              {log.changes && <div className="text-xs text-gray-500 mt-0.5">Changed: {log.changes}</div>}
            </div>
            <div className="shrink-0 text-xs text-gray-400 whitespace-nowrap">{fmtDateTime(log.createdAt)}</div>
          </div>
        ))}
        {logs.length === 0 && <div className="px-4 py-8 text-center text-gray-400 text-sm">No activity yet.</div>}
      </div>
    </div>
  );
}
