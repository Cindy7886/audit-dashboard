import type { Engagement } from "@prisma/client";
import { AA_FILE_STATUS_LABELS, type AaFileStatus } from "./constants";

export const EXCEL_HEADERS = [
  "Client name",
  "Year end date",
  "Reporting framework",
  "Type",
  "Approx fee",
  "Deadline for audit clearance",
  "Planning month",
  "Staff assigned",
  "Engagement letter issued",
  "Engagement letter date",
  "Staff discussion sign-off",
  "Planning start date",
  "Partner review completed",
  "Partner review date",
  "Audit report date",
  "Management letter sent",
  "Management letter date",
  "AA file status",
  "Billed",
  "Billed date",
  "Notes",
] as const;

const AA_LABEL_TO_KEY: Record<string, AaFileStatus> = {
  "not started": "NOT_STARTED",
  wip: "WIP",
  done: "DONE",
};

function boolToYesNo(v: boolean): string {
  return v ? "Yes" : "No";
}

function yesNoToBool(v: unknown): boolean {
  const s = String(v ?? "").trim().toLowerCase();
  return s === "yes" || s === "y" || s === "true" || s === "1";
}

function dateToExcel(d: Date | null): Date | null {
  return d ?? null;
}

function excelToDate(v: unknown): Date | null {
  if (v instanceof Date) return v;
  const s = String(v ?? "").trim();
  if (!s) return null;
  const d = new Date(s);
  return isNaN(d.getTime()) ? null : d;
}

function feeToExcel(fee: number | null): number | null {
  return fee ?? null;
}

function excelToFee(v: unknown): number | null {
  if (v === null || v === undefined || v === "") return null;
  const n = Number(v);
  return isNaN(n) ? null : n;
}

export function engagementToRow(e: Engagement): (string | number | Date | null)[] {
  return [
    e.clientName,
    dateToExcel(e.yearEndDate),
    e.framework,
    e.engagementType,
    feeToExcel(e.approxFee),
    dateToExcel(e.clearanceDeadline),
    e.planningMonth ?? "",
    e.staffAssigned ?? "",
    boolToYesNo(e.engagementLetterIssued),
    dateToExcel(e.engagementLetterDate),
    boolToYesNo(e.staffSignOff),
    dateToExcel(e.planningStartDate),
    boolToYesNo(e.partnerReviewDone),
    dateToExcel(e.partnerReviewDate),
    dateToExcel(e.auditReportDate),
    boolToYesNo(e.managementLetterSent),
    dateToExcel(e.managementLetterDate),
    AA_FILE_STATUS_LABELS[e.aaFileStatus as AaFileStatus] ?? e.aaFileStatus,
    boolToYesNo(e.billed),
    dateToExcel(e.billedDate),
    e.notes ?? "",
  ];
}

export type ParsedEngagementRow = {
  clientName: string;
  yearEndDate: Date | null;
  framework: string;
  engagementType: string;
  approxFee: number | null;
  clearanceDeadline: Date | null;
  planningMonth: string | null;
  staffAssigned: string | null;
  engagementLetterIssued: boolean;
  engagementLetterDate: Date | null;
  staffSignOff: boolean;
  planningStartDate: Date | null;
  partnerReviewDone: boolean;
  partnerReviewDate: Date | null;
  auditReportDate: Date | null;
  managementLetterSent: boolean;
  managementLetterDate: Date | null;
  aaFileStatus: AaFileStatus;
  billed: boolean;
  billedDate: Date | null;
  notes: string | null;
};

export function rowToEngagementData(cells: unknown[]): ParsedEngagementRow | null {
  const clientName = String(cells[0] ?? "").trim();
  if (!clientName) return null;

  const aaLabel = String(cells[17] ?? "").trim().toLowerCase();

  return {
    clientName,
    yearEndDate: excelToDate(cells[1]),
    framework: String(cells[2] ?? "").trim(),
    engagementType: String(cells[3] ?? "").trim(),
    approxFee: excelToFee(cells[4]),
    clearanceDeadline: excelToDate(cells[5]),
    planningMonth: String(cells[6] ?? "").trim() || null,
    staffAssigned: String(cells[7] ?? "").trim() || null,
    engagementLetterIssued: yesNoToBool(cells[8]),
    engagementLetterDate: excelToDate(cells[9]),
    staffSignOff: yesNoToBool(cells[10]),
    planningStartDate: excelToDate(cells[11]),
    partnerReviewDone: yesNoToBool(cells[12]),
    partnerReviewDate: excelToDate(cells[13]),
    auditReportDate: excelToDate(cells[14]),
    managementLetterSent: yesNoToBool(cells[15]),
    managementLetterDate: excelToDate(cells[16]),
    aaFileStatus: AA_LABEL_TO_KEY[aaLabel] ?? "NOT_STARTED",
    billed: yesNoToBool(cells[18]),
    billedDate: excelToDate(cells[19]),
    notes: String(cells[20] ?? "").trim() || null,
  };
}
