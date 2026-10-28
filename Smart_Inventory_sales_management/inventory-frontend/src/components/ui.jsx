import { fmtValue, humanize, visibleKeys } from '../format';

export function Alert({ type = 'error', children, onClose }) {
  if (!children) return null;
  return (
    <div className={`alert ${type}`}>
      <span>{children}</span>
      {onClose && (
        <button className="alert-x" onClick={onClose} aria-label="Dismiss">
          ×
        </button>
      )}
    </div>
  );
}

export function Modal({ title, onClose, children }) {
  return (
    <div className="overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-head">
          <h3>{title}</h3>
          <button className="alert-x" onClick={onClose} aria-label="Close">
            ×
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function PageHead({ title, subtitle, children }) {
  return (
    <div className="page-head">
      <div>
        <h1>{title}</h1>
        {subtitle && <p className="muted">{subtitle}</p>}
      </div>
      <div className="page-actions">{children}</div>
    </div>
  );
}

export function Spinner() {
  return <div className="spinner" role="status" aria-label="Loading" />;
}

// Generic table. columns: [{ key, label, render?(row) }]. If omitted, derived from the first row.
export function Table({ rows, columns, actions }) {
  if (!rows?.length) return <div className="empty">Nothing to show yet.</div>;
  const cols =
    columns ||
    visibleKeys(rows[0]).map((k) => ({ key: k, label: humanize(k), render: (r) => fmtValue(k, r[k]) }));
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            {cols.map((c) => (
              <th key={c.key}>{c.label}</th>
            ))}
            {actions && <th />}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={r._id || i}>
              {cols.map((c) => (
                <td key={c.key} data-label={c.label}>
                  {c.render ? c.render(r) : fmtValue(c.key, r[c.key])}
                </td>
              ))}
              {actions && <td className="row-actions">{actions(r)}</td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// Renders any report payload: scalar fields become stat cards, arrays become tables,
// nested objects are rendered recursively.
export function DataView({ data }) {
  if (data == null) return null;
  if (Array.isArray(data)) return <Table rows={data} />;
  if (typeof data !== 'object') return <p>{String(data)}</p>;

  const entries = Object.entries(data).filter(([k]) => !['status', 'message', '__v'].includes(k));
  const scalars = entries.filter(([, v]) => v === null || typeof v !== 'object');
  const complex = entries.filter(([, v]) => v !== null && typeof v === 'object');

  return (
    <div className="stack">
      {scalars.length > 0 && (
        <div className="stat-grid">
          {scalars.map(([k, v]) => (
            <div className="stat" key={k}>
              <span className="stat-label">{humanize(k)}</span>
              <span className="stat-value">{fmtValue(k, v)}</span>
            </div>
          ))}
        </div>
      )}
      {complex.map(([k, v]) => (
        <section className="card" key={k}>
          <h3>{humanize(k)}</h3>
          <DataView data={v} />
        </section>
      ))}
    </div>
  );
}
