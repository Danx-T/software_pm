export const UTF8_BOM = '\uFEFF';

const FORMULA_PREFIX_REGEX = /^[=+\-@]/;

export function escapeCsvCell(value) {
  if (value === null || value === undefined) {
    return '';
  }

  let str = String(value);

  // Neutralize spreadsheet formula injection
  if (FORMULA_PREFIX_REGEX.test(str)) {
    str = `'${str}`;
  }

  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }

  return str;
}

/**
 * Generates an RFC 4180 CSV string prefixed with UTF-8 BOM (\uFEFF) so
 * Microsoft Excel on Windows opens Turkish characters (ç, ğ, ı, İ, ö, ş, ü)
 * without encoding corruption.
 */
export function buildUtf8BomCsv(headers, rows) {
  const headerLine = headers.map(escapeCsvCell).join(',');
  const dataLines = rows.map((row) => row.map(escapeCsvCell).join(','));
  return `${UTF8_BOM}${[headerLine, ...dataLines].join('\r\n')}\r\n`;
}
