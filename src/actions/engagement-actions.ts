"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";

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

export async function updateEngagementAction(id: string, formData: FormData) {
  const data = buildEngagementData(formData);
  await prisma.engagement.update({ where: { id }, data });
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
  revalidatePath("/");
  redirect(`/engagements/${created.id}`);
}

export async function deleteEngagementAction(id: string) {
  await prisma.engagement.delete({ where: { id } });
  revalidatePath("/");
  redirect("/");
}
