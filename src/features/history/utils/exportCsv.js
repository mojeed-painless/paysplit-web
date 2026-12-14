const HEADERS = ['Reference', 'Destination', 'Category', 'Date', 'Status', 'Amount'];

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 0);
}

export function exportCsv(rows, filename = 'paysplit-transactions.csv') {
  const escapeValue = (value) => `"${String(value).replace(/"/g, '""')}"`;
  const lines = [
    HEADERS,
    ...rows.map((row) => [
      row.reference,
      row.destination,
      row.category,
      row.date,
      row.status,
      row.amount,
    ]),
  ];
  const blob = new Blob(
    [lines.map((line) => line.map(escapeValue).join(',')).join('\n')],
    { type: 'text/csv;charset=utf-8' },
  );
  downloadBlob(blob, filename);
}

export function downloadCsvResponse(response, fallbackFilename = 'paysplit-transactions.csv') {
  const headers = response?.headers || {};
  const contentDisposition = Object.entries(headers)
    .find(([name]) => name.toLowerCase() === 'content-disposition')?.[1] || '';
  const encodedName = contentDisposition.match(/filename\*=UTF-8''([^;]+)/i)?.[1];
  const plainName = contentDisposition.match(/filename="?([^";]+)"?/i)?.[1];
  const providedName = encodedName
    ? decodeURIComponent(encodedName)
    : plainName;
  const filename = String(providedName || fallbackFilename)
    .replace(/[\\/:*?"<>|]/g, '_')
    .trim() || fallbackFilename;
  const blob = response?.data instanceof Blob
    ? response.data
    : new Blob([response?.data ?? response], { type: 'text/csv;charset=utf-8' });

  downloadBlob(blob, filename);
}
