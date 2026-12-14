import { ChevronRight } from 'lucide-react';
import DataTable from '../../wallet/components/DataTable.jsx';
import MerchantIcon from '../../wallet/components/MerchantIcon.jsx';

const Tag = ({ children }) => <span className="tag">{children}</span>;
const Status = ({ transaction }) => (
  <span className={`status status--${transaction.statusKey}`}>
    {transaction.status}
  </span>
);
const toneOf = (transaction) =>
  transaction.tone ?? (transaction.direction === 'in' ? 'green' : 'blue');

export function ActivityTable({ rows, caption, onOpen }) {
  const columns = [
    { key: 'reference', header: 'Reference', width: 265 },
    {
      key: 'destination',
      header: 'Destination',
      width: 281,
      render: (row) => (
        <span className="destination">
          <MerchantIcon tone={toneOf(row)} />
          {row.destination}
        </span>
      ),
    },
    { key: 'category', header: 'Category', width: 203, render: (row) => <Tag>{row.category}</Tag> },
    { key: 'date', header: 'Date', width: 211 },
    { key: 'status', header: 'Status', width: 123, render: (row) => <Status transaction={row} /> },
    {
      key: 'amount',
      header: 'Amount',
      width: 170,
      render: (row) => <span className={`amount--${toneOf(row)}`}>{row.amount}</span>,
    },
    {
      key: 'go',
      header: '',
      width: 56,
      align: 'right',
      render: (row) => (
        <button
          type="button"
          className="icon-actions__btn"
          aria-label={`View details for ${row.destination}`}
          onClick={() => onOpen?.(row)}
        >
          <ChevronRight size={20} />
        </button>
      ),
    },
  ];

  return <DataTable columns={columns} rows={rows} caption={caption} />;
}
