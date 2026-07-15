"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

function parseDate(value: FormDataEntryValue | null): Date | null {
  const s = String(value || "").trim();
  if (!s) return null;
  const d = new Date(s + "T00:00:00");
  return isNaN(d.getTime()) ? null : d;
}

function parseFee(value: FormDataEntryValue | null): number | null {
  const s = String(value || "").trim();
  if (!s) return null;
  const n = Number(s);
  return isNaN(n) ? null : n;
}

function buildEngagementData(formData: FormData) {
  return {
    clientName: String(formData.get("clientName") || "").trim(),
    yearEndDate: parseDate(formData.get("yearEndDate")),
    framework: String(formData.get("framework") || ""),
    engagementType: String(formData.get("engagementType") || ""),
    approxFee: parseFee(formData.get("approxFee")),
    clearanceDeadline: parseDate(formData.get("clearanceDeadline")),
    planningMonth: String(formData.get("planningMonth") || "").trim() || null,
    staffAssigned: String(formData.get("staffAssigned") || "").trim() || null,
    engagementLetterIssued: formData.get("engagementLetterIssued") === "on",
    engagementLetterDate: parseDate(formData.get("engagementLetterDate")),
    staffSignOff: formData.get("staffSignOff") === "on",
    planningStartDate: parseDate(formData.get("planningStartDate")),
    partnerReviewDone: formData.get("partnerReviewDone") === "on",
    partnerReviewDate: parseDate(formData.get("partnerReviewDate")),
    auditReportDate: parseDate(formData.get("auditReportDate")),
    managementLetterSent: formData.get("managementLetterSent") === "on",
    managementLetterDate: parseDate(formData.get("managementLetterDate")),
    aaFileStatus: String(formData.get("aaFileStatus") || "NOT_STARTED"),
    billed: formData.get("billed") === "on",
    billedDate: parseDate(formData.get("billedDate")),
    notes: String(formData.get("notes") || "").trim() || null,
  };
}

const FIELD_LABELS: Record<string, string> = {
  clientName: "Client name",
  yearEndDate: "Year end date",
  framework: "Framework",
  engagementType: "Type",
  approxFee: "Approx. fee",
  clearanceDeadline: "Deadline",
  planningMonth: "Planning month",
  staffAssigned: "Staff assigned",
  engagementLetterIssued: "Engagement letter issued",
  engagementLetterDate: "Engagement letter date",
  staffSignOff: "Staff sign-off",
  planningStartDate: "Planning start date",
  partnerReviewDone: "Partner review completed",
  partnerReviewDate: "Partner review date",
  auditReportDate: "Audit report date",
  managementLetterSent: "Management letter sent",
  managementLetterDate: "Management letter date",
  aaFileStatus: "AA file status",
  billed: "Billed",
  billedDate: "Billed date",
  notes: "Notes",
};

function valuesEqual(a: unknown, b: unknown): boolean {
  if (a instanceof Date || b instanceof Date) {
    const at = a instanceof Date ? a.getTime() : a;
    const bt = b instanceof Date ? b.getTime() : b;
    return at === bt;
  }
  return a === b;
}

function summarizeChanges(before: Record<string, unknown>, after: Record<string, unknown>): string | null {
  const changed: string[] = [];
  for (const key of Object.keys(FIELD_LABELS)) {
    if (!valuesEqual(before[key] ?? null, after[key] ?? null)) {
      changed.push(FIELD_LABELS[key]);
    }
  }
  return changed.length ? changed.join(", ") : null;
}

async function currentStaffName(): Promise<string> {
  const user = await getCurrentUser();
  return user?.name ?? "Unknown";
}

export async function updateEngagementAction(id: string, formData: FormData) {
  const data = buildEngagementData(formData);
  const before = await prisma.engagement.findUnique({ where: { id } });
  const updated = await prisma.engagement.update({ where: { id }, data });

  const changes = before ? summarizeChanges(before, updated) : null;
  await prisma.activityLog.create({
    data: {
      engagementId: id,
      clientName: updated.clientName,
      action: "UPDATED",
      staffName: await currentStaffName(),
      changes,
    },
  });

  revalidatePath("/");
  revalidatePath(`/engagements/${id}`);
  redirect("/");
}

export async function createEngagementAction(formData: FormData) {
  const data = buildEngagementData(formData);
  if (!data.clientName) {
    throw new Error("Client name is required");
  }
  const created = await prisma.engagement.create({ data });

  await prisma.activityLog.create({
    data: {
      engagementId: created.id,
      clientName: created.clientName,
      action: "CREATED",
      staffName: await currentStaffName(),
    },
  });

  revalidatePath("/");
  redirect(`/engagements/${created.id}`);
}

export async function deleteEngagementAction(id: string) {
  const existing = await prisma.engagement.findUnique({ where: { id } });

  await prisma.activityLog.create({
    data: {
      engagementId: id,
      clientName: existing?.clientName ?? "Unknown",
      action: "DELETED",
      staffName: await currentStaffName(),
    },
  });

  await prisma.engagement.delete({ where: { id } });
  revalidatePath("/");
  redirect("/");
}
