import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { updateEngagementAction, deleteEngagementAction } from "@/actions/engagement-actions";
import { toDateInputValue } from "@/lib/domain";
import EngagementForm from "../engagement-form";

export default async function EngagementDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const engagement = await prisma.engagement.findUnique({ where: { id } });
  if (!engagement) notFound();

  const lastLog = await prisma.activityLog.findFirst({
    where: { engagementId: id },
    orderBy: { createdAt: "desc" },
  });

  const initial = {
    id: engagement.id,
    clientName: engagement.clientName,
    yearEndDate: toDateInputValue(engagement.yearEndDate),
    framework: engagement.framework,
    engagementType: engagement.engagementType,
    approxFee: engagement.approxFee?.toString() ?? "",
    clearanceDeadline: toDateInputValue(engagement.clearanceDeadline),
    planningMonth: engagement.planningMonth ?? "",
    staffAssigned: engagement.staffAssigned ?? "",
    engagementLetterIssued: engagement.engagementLetterIssued,
    engagementLetterDate: toDateInputValue(engagement.engagementLetterDate),
    staffSignOff: engagement.staffSignOff,
    planningStartDate: toDateInputValue(engagement.planningStartDate),
    partnerReviewDone: engagement.partnerReviewDone,
    partnerReviewDate: toDateInputValue(engagement.partnerReviewDate),
    auditReportDate: toDateInputValue(engagement.auditReportDate),
    managementLetterSent: engagement.managementLetterSent,
    managementLetterDate: toDateInputValue(engagement.managementLetterDate),
    aaFileStatus: engagement.aaFileStatus,
    billed: engagement.billed,
    billedDate: toDateInputValue(engagement.billedDate),
    notes: engagement.notes ?? "",
  };

  const boundUpdate = updateEngagementAction.bind(null, id);
  const boundDelete = deleteEngagementAction.bind(null, id);

  return (
    <div className="flex-1 max-w-3xl w-full mx-auto px-4 sm:px-6 py-6">
      <div className="mb-4">
        <a href="/" className="text-sm text-gray-500 hover:text-gray-900">
          ← Back to dashboard
        </a>
        <h1 className="text-lg font-semibold text-gray-900 mt-1">{engagement.clientName}</h1>
        {lastLog && (
          <p className="text-xs text-gray-400 mt-1">
            Last {lastLog.action.toLowerCase()} by {lastLog.staffName} on{" "}
            {lastLog.createdAt.toLocaleString("en-NZ", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}
          </p>
        )}
      </div>
      <EngagementForm initial={initial} action={boundUpdate} deleteAction={boundDelete} />
    </div>
  );
}
