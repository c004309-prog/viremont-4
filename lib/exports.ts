import { format } from "date-fns";
import { buildBasicAnalytics, buildCategoryBreakdown, type AnalyticsTransaction } from "@/lib/finance";
import { currency, percentage } from "@/lib/utils";

type ExportPosition = {
  assetName: string;
  symbol: string;
  quantity: number;
  buyPrice: number;
  livePrice: number;
  currentValue: number;
  profitLoss: number;
  percentageChange: number;
};

function escapeCsv(value: string | number | null | undefined) {
  const normalized = value === null || value === undefined ? "" : String(value);
  if (normalized.includes(",") || normalized.includes("\"") || normalized.includes("\n")) {
    return `"${normalized.replace(/"/g, "\"\"")}"`;
  }
  return normalized;
}

export function buildReportCsv({
  tier,
  transactions,
  positions
}: {
  tier: string;
  transactions: AnalyticsTransaction[];
  positions: ExportPosition[];
}) {
  const header = ["section", "type", "date", "category", "description", "amount", "asset", "symbol", "quantity", "buyPrice", "livePrice", "currentValue", "profitLoss", "percentageChange"].join(",");
  const transactionRows = transactions.map((transaction) =>
    [
      "transaction",
      transaction.type,
      format(new Date(transaction.occurredAt), "yyyy-MM-dd"),
      transaction.category,
      transaction.description || "",
      Number(transaction.amount).toFixed(2),
      "",
      "",
      "",
      "",
      "",
      "",
      "",
      ""
    ]
      .map(escapeCsv)
      .join(",")
  );

  const positionRows = positions.map((position) =>
    [
      "position",
      "",
      "",
      "",
      "",
      "",
      position.assetName,
      position.symbol,
      position.quantity.toFixed(8),
      position.buyPrice.toFixed(4),
      position.livePrice.toFixed(4),
      position.currentValue.toFixed(2),
      position.profitLoss.toFixed(2),
      position.percentageChange.toFixed(2)
    ]
      .map(escapeCsv)
      .join(",")
  );

  return [`report_tier,${escapeCsv(tier)}`, header, ...transactionRows, ...positionRows].join("\n");
}

function escapePdfText(value: string) {
  return value.replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
}

export function buildReportPdf({
  tier,
  transactions,
  positions
}: {
  tier: string;
  transactions: AnalyticsTransaction[];
  positions: ExportPosition[];
}) {
  const analytics = buildBasicAnalytics(transactions);
  const topCategories = buildCategoryBreakdown(transactions).slice(0, 3);

  const lines = [
    "Viremont Premium Report",
    `Generated: ${format(new Date(), "yyyy-MM-dd HH:mm")}`,
    `Tier: ${tier}`,
    `Transactions exported: ${transactions.length}`,
    `Balance: ${currency(analytics.balance)}`,
    `Income: ${currency(analytics.income)}`,
    `Expenses: ${currency(analytics.expenses)}`,
    "Top categories:",
    ...topCategories.map((category) => `- ${category.category}: ${currency(category.total)}`),
    "Portfolio positions:",
    ...positions.map(
      (position) =>
        `- ${position.assetName} (${position.symbol}) | ${currency(position.currentValue)} | ${currency(position.profitLoss)} | ${percentage(position.percentageChange)}`
    )
  ];

  const content = [
    "BT",
    "/F1 16 Tf",
    "50 780 Td",
    ...lines.flatMap((line, index) => [
      `${index === 0 ? "" : "0 -20 Td"}`,
      `(${escapePdfText(line)}) Tj`
    ]).filter(Boolean),
    "ET"
  ].join("\n");

  const objects = [
    "1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj",
    "2 0 obj\n<< /Type /Pages /Count 1 /Kids [3 0 R] >>\nendobj",
    "3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 5 0 R >> >> /Contents 4 0 R >>\nendobj",
    `4 0 obj\n<< /Length ${content.length} >>\nstream\n${content}\nendstream\nendobj`,
    "5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj"
  ];

  let pdf = "%PDF-1.4\n";
  const offsets: number[] = [];
  for (const object of objects) {
    offsets.push(pdf.length);
    pdf += `${object}\n`;
  }

  const xrefPosition = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  pdf += offsets.map((offset) => `${offset.toString().padStart(10, "0")} 00000 n `).join("\n");
  pdf += `\ntrailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefPosition}\n%%EOF`;

  return Buffer.from(pdf, "utf-8");
}
