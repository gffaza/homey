const CSV_DELIMITER = ";";

function isDangerousCsvCell(value: string) {
  return /^[\t\r ]*[=+\-@]/.test(value) || value.startsWith("\t") || value.startsWith("\r");
}

export function escapeCsvCell(value: string) {
  const neutralized = isDangerousCsvCell(value) ? `'${value}` : value;
  const mustQuote =
    neutralized.includes(CSV_DELIMITER) ||
    neutralized.includes('"') ||
    neutralized.includes("\n") ||
    neutralized.includes("\r") ||
    neutralized.startsWith("'");

  if (!mustQuote) {
    return neutralized;
  }

  return `"${neutralized.replaceAll('"', '""')}"`;
}

export function buildCsv(rows: string[][]) {
  return rows.map((row) => row.map(escapeCsvCell).join(CSV_DELIMITER)).join("\r\n");
}

export function csvDownloadBody(csv: string) {
  return `\uFEFF${csv}\r\n`;
}
