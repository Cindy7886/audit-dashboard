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
    billed: e.billed,
    stage: computeStage(e),
    overdue: isOverdue(e),
  }));

  return <DashboardClient rows={rows} />;
}
