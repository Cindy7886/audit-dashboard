import Link from "next/link";
import { prisma } from "@/lib/prisma";
import InsightsClient from "./insights-client";

export default async function InsightsPage() {
  const engagements = await prisma.engagement.findMany({
    select: { clientName: true, yearEndDate: true, framework: true, approxFee: true },
  });

  const rows = engagements.map((e) => ({
    clientName: e.clientName,
    yearEndMonth: e.yearEndDate ? e.yearEndDate.getUTCMonth() : null,
    framework: e.framework || "Not set",
    approxFee: e.approxFee,
  }));

  return (
    <div className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-6">
      <div className="mb-4">
        <Link href="/" className="text-sm text-gray-500 hover:text-gray-900">
          ← Back to dashboard
        </Link>
        <h1 className="text-lg font-semibold text-gray-900 mt-1">Insights</h1>
        <p className="text-sm text-gray-500">Engagement volume by year end, and revenue by framework</p>
      </div>
      <InsightsClient rows={rows} />
    </div>
  );
}
