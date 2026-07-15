import ExcelJS from "exceljs";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { EXCEL_HEADERS, engagementToRow } from "@/lib/excel";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return new Response("Unauthorized", { status: 401 });
  }

  const engagements = await prisma.engagement.findMany({ orderBy: { clientName: "asc" } });

  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet("Engagements");

  sheet.columns = EXCEL_HEADERS.map((header) => ({ header, key: header, width: 22 }));
  sheet.getRow(1).font = { bold: true };

  const dateColumns = [2, 6, 10, 12, 14, 15, 17, 20];
  engagements.forEach((e) => {
    const row = sheet.addRow(engagementToRow(e));
    dateColumns.forEach((col) => {
      const cell = row.getCell(col);
      if (cell.value instanceof Date) {
        cell.numFmt = "dd/mm/yyyy";
      }
    });
  });

  const buffer = await workbook.xlsx.writeBuffer();
  const filename = `engagements-${new Date().toISOString().slice(0, 10)}.xlsx`;

  return new Response(buffer, {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="${filename}"`,
    },
  });
}
