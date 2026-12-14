import './DataTable.css';

/** columns: [{ key, header, width, align, render?(row) }] */
export default function DataTable({ columns, rows, caption }) {
  return (
    <div className="data-table">
      <div className="data-table__scroll">
        <table className="data-table__table">
          <caption className="sr-only">{caption}</caption>
          <colgroup>
            <col style={{ width: 44 }} />
            {columns.map((c) => <col key={c.key} style={c.width ? { width: c.width } : undefined} />)}
          </colgroup>
          <thead>
            <tr>
              <th className="data-table__cell data-table__cell--check"><input type="checkbox" className="checkbox" aria-label="Select all" /></th>
              {columns.map((c) => (
                <th key={c.key} className="data-table__cell data-table__cell--head" style={{ textAlign: c.headAlign ?? c.align }} scope="col">{c.header}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id} className="data-table__row">
                <td className="data-table__cell data-table__cell--check"><input type="checkbox" className="checkbox" aria-label={`Select row ${row.id}`} /></td>
                {columns.map((c) => (
                  <td key={c.key} className="data-table__cell" style={{ textAlign: c.align }}>{c.render ? c.render(row) : row[c.key]}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
