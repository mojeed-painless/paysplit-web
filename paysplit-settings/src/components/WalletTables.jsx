import { ChevronRight } from 'lucide-react';
import DataTable from './DataTable.jsx';
import MerchantIcon from './MerchantIcon.jsx';

const Tag = ({ children }) => <span className="tag">{children}</span>;
const Status = ({ children }) => <span className="status">{children}</span>;

const toneOf = (r) => r.tone ?? (r.direction === 'in' ? 'green' : 'blue');

export function ActivityTable({ rows, caption, onOpen }) {
  const columns = [
    { key: 'reference', header: 'Reference', width: 265 },
    { key: 'destination', header: 'Destination', width: 281, render: (r) => (
      <span className="destination"><MerchantIcon tone={toneOf(r)} />{r.destination}</span>
    ) },
    { key: 'category', header: 'Category', width: 203, render: (r) => <Tag>{r.category}</Tag> },
    { key: 'date', header: 'Date', width: 211 },
    { key: 'status', header: 'Status', width: 123, render: (r) => <Status>{r.status}</Status> },
    { key: 'amount', header: 'Amount', width: 170, render: (r) => (
      <span className={`amount--${toneOf(r)}`}>{r.amount}</span>
    ) },
    { key: 'go', header: '', width: 56, align: 'right', render: (r) => (
      <button className="icon-actions__btn" aria-label={`View details for ${r.destination}`} onClick={() => onOpen?.(r)}><ChevronRight size={20} /></button>
    ) },
  ];
  return <DataTable columns={columns} rows={rows} caption={caption} />;
}
