import './dashboard-components.css';
import EmptyState from './EmptyState';

export default function DataTable({ columns, rows, emptyMessage = 'No data yet.' }) {
  if (!rows || rows.length === 0) {
    return <EmptyState title={emptyMessage} />;
  }

  return (
    <div className="vtable-wrap">
      <table className="vtable">
        <thead>
          <tr>
            {columns.map(col => (
              <th key={col.key}>{col.label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={row.id ?? i}>
              {columns.map(col => (
                <td key={col.key} data-label={col.label}>
                  {col.render ? col.render(row) : row[col.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
