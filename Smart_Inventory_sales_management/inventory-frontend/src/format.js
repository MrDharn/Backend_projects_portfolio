const MONEY = /price|revenue|profit|cost|total|amount|sales|value/i;
const HIDDEN = new Set(['_id', '__v', 'id', 'password']);

export const naira = (n) => '₦' + Number(n || 0).toLocaleString();

export function humanize(key) {
  return key
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/[_-]/g, ' ')
    .replace(/^./, (c) => c.toUpperCase());
}

// Turn a populated reference ({_id, name...}) or plain id into display text.
export function label(x) {
  if (x == null) return '—';
  if (typeof x !== 'object') return String(x);
  return (
    x.productName || x.name || x.categoryName || x.supplierName || x.username || x.email || x._id || '—'
  );
}

export function idOf(x) {
  return x && typeof x === 'object' ? x._id : x || '';
}

export function fmtValue(key, v) {
  if (v == null || v === '') return '—';
  if (typeof v === 'number') return MONEY.test(key) ? naira(v) : v.toLocaleString();
  if (typeof v === 'boolean') return v ? 'Yes' : 'No';
  if (typeof v === 'object') return label(v);
  if (/date|createdAt|updatedAt/i.test(key) && !isNaN(Date.parse(v))) {
    return new Date(v).toLocaleString();
  }
  return String(v);
}

export function visibleKeys(row) {
  return Object.keys(row).filter((k) => !HIDDEN.has(k));
}

// Pick the first defined value among several possible field names.
export function pick(row, ...keys) {
  for (const k of keys) if (row?.[k] !== undefined && row?.[k] !== null) return row[k];
  return undefined;
}
