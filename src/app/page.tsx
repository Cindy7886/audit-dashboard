import { prisma } from "@/lib/prisma";
import { computeStage, isOverdue } from "@/lib/domain";
import DashboardClient from "./dashboard-client";

export default async function DashboardPage() {
  const engagements = await prisma.engagement.findMany({ orderBy: { clientName: "asc" } });

  const rows = engagements.map((e) => ({
    id: e.id,
    clientName: e.clientName,
    yearEndDate: e.yearEndDate ? e.yearEndDate.toISOString() : null,
    framework: e.framework,
    engagementType: e.engagementType,
    approxFee: e.approxFee,
    clearanceDeadline: e.clearanceDeadline ? e.clearanceDeadline.toISOString() : null,
    planningMonth: e.planningMonth,
    staffAssigned: e.staffAssigned,
    stage: computeStage(e),
    overdue: isOverdue(e),
  }));

  const total = rows.length;
  const doneCount = rows.filter((r) => r.stage === "done").length;
  const overdueCount = rows.filter((r) => r.overdue).length;
  const feeTotal = rows.reduce((s, r) => s + (r.approxFee ?? 0), 0);

  return <DashboardClient rows={rows} stats={{ total, doneCount, overdueCount, feeTotal }} />;
}
