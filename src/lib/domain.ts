import type { Engagement } from "@prisma/client";
import type { Stage } from "./constants";

export function computeStage(e: Pick<Engagement, "aaFileStatus" | "auditReportDate" | "partnerReviewDone" | "engagementLetterIssued" | "staffSignOff" | "planningStartDate">): Stage {
  if (e.aaFileStatus === "DONE") return "done";
  if (e.auditReportDate || e.partnerReviewDone) return "completion";
  if (e.engagementLetterIssued || e.staffSignOff || e.planningStartDate) return "commencement";
  return "planning";
}

export function isOverdue(e: Pick<Engagement, "clearanceDeadline" | "aaFileStatus" | "auditReportDate" | "partnerReviewDone" | "engagementLetterIssued" | "staffSignOff" | "planningStartDate">): boolean {
  if (!e.clearanceDeadline) return false;
  if (computeStage(e) === "done") return false;
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  return e.clearanceDeadline < startOfToday;
}

export function formatFee(fee: number | null): string {
  if (fee === null || fee === undefined) return "–";
  return "$" + Math.round(fee).toLocaleString("en-NZ");
}

export function formatDate(d: Date | null): string {
  if (!d) return "–";
  return d.toLocaleDateString("en-NZ", { day: "2-digit", month: "short", year: "numeric" });
}

export function toDateInputValue(d: Date | null): string {
  if (!d) return "";
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}
