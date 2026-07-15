import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import fs from "node:fs";
import path from "node:path";

const prisma = new PrismaClient();

type SourceRow = {
  client: string;
  yearEnd: string;
  framework: string;
  type: string;
  fee: number;
  deadline: string;
  planningMonth: string;
  staff: string;
  engagementLetter: string;
  staffSignOff: string;
  planningStart: string;
  partnerReview: string;
  auditReportDate: string;
  mgmtLetter: string;
  aaReady: string;
  notes: string;
};

function isIsoDate(s: string | undefined | null): boolean {
  return !!s && /^\d{4}-\d{2}-\d{2}/.test(s);
}

function toDate(s: string | undefined | null): Date | null {
  if (!isIsoDate(s)) return null;
  return new Date(s!.slice(0, 10) + "T00:00:00");
}

function truthy(s: string | undefined | null): boolean {
  return !!(s && s.trim() !== "");
}

function transform(row: SourceRow) {
  const extraNotes: string[] = [];

  let clearanceDeadline = toDate(row.deadline);
  if (!clearanceDeadline && truthy(row.deadline)) {
    extraNotes.push(`Deadline note: ${row.deadline}`);
  }

  let planningStartDate = toDate(row.planningStart);
  if (!planningStartDate && truthy(row.planningStart)) {
    extraNotes.push(`Planning start note: ${row.planningStart}`);
  }

  const mgmtRaw = (row.mgmtLetter || "").trim();
  const managementLetterSent = truthy(mgmtRaw) && mgmtRaw.toLowerCase() !== "n/a";
  const managementLetterDate = toDate(mgmtRaw);
  if (mgmtRaw.toLowerCase() === "n/a") extraNotes.push("Management letter: n/a");

  const aaRaw = (row.aaReady || "").trim().toLowerCase();
  const aaFileStatus = aaRaw === "yes" || aaRaw === "done" ? "DONE" : aaRaw === "wip" ? "WIP" : "NOT_STARTED";

  const notes = [row.notes, ...extraNotes].filter(Boolean).join(" | ") || null;

  return {
    clientName: row.client,
    yearEndDate: toDate(row.yearEnd),
    framework: row.framework || "",
    engagementType: row.type || "",
    approxFee: typeof row.fee === "number" ? row.fee : null,
    clearanceDeadline,
    planningMonth: row.planningMonth || null,
    staffAssigned: row.staff || null,
    engagementLetterIssued: truthy(row.engagementLetter),
    engagementLetterDate: toDate(row.engagementLetter),
    staffSignOff: truthy(row.staffSignOff),
    planningStartDate,
    partnerReviewDone: truthy(row.partnerReview),
    partnerReviewDate: toDate(row.partnerReview),
    auditReportDate: toDate(row.auditReportDate),
    managementLetterSent,
    managementLetterDate,
    aaFileStatus,
    notes,
  };
}

async function seedStaff() {
  const names = ["Van", "Anna", "Greg", "Richard"];

  for (const name of names) {
    const existing = await prisma.staff.findUnique({ where: { name } });
    if (existing) continue;

    const envKey = `SEED_PASSWORD_${name.toUpperCase()}`;
    const password = process.env[envKey];
    if (!password) {
      console.log(`Skipping ${name}: set ${envKey} in .env to create this account.`);
      continue;
    }

    const passwordHash = await bcrypt.hash(password, 10);
    await prisma.staff.create({ data: { name, passwordHash } });
    console.log(`Created staff account: ${name}`);
  }
}

async function seedEngagements() {
  const dataPath = path.join(__dirname, "..", "data-seed.json");
  const raw = fs.readFileSync(dataPath, "utf8");
  const rows: SourceRow[] = JSON.parse(raw);

  const existing = await prisma.engagement.count();
  if (existing > 0) {
    console.log(`Engagement table already has ${existing} rows — skipping import.`);
    return;
  }

  for (const row of rows) {
    const data = transform(row);
    await prisma.engagement.create({ data });
  }
  console.log(`Imported ${rows.length} engagements.`);
}

async function main() {
  await seedStaff();
  await seedEngagements();
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
