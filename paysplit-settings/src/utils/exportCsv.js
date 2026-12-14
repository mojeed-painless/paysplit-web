const HEADERS = ['Reference', 'Destination', 'Category', 'Date', 'Status', 'Amount'];

export function exportCsv(rows, filename = 'paysplit-statement.csv') {
  const esc = (v) => `"${String(v).replace(/"/g, '""')}"`;
  const lines = [HEADERS, ...rows.map((r) => [r.reference, r.destination, r.category, r.date, r.status, r.amount])];
  const blob = new Blob([lines.map((l) => l.map(esc).join(',')).join('\n')], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
