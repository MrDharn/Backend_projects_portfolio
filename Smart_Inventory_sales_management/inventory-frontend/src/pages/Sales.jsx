import { useState } from 'react';
import { api, items } from '../api';
import { Alert, PageHead, Spinner, Table } from '../components/ui';
import { fmtValue, label, naira, pick } from '../format';
import useFetch from '../components/useFetch';

export default function Sales() {
  const { data, loading, error, reload } = useFetch('/sales');
  const [form, setForm] = useState({ product: '', quantitySold: 1, customerName: '' });
  const [msg, setMsg] = useState({ type: 'error', text: '' });
  const [busy, setBusy] = useState(false);

  const rows = items(data);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setMsg({ type: 'error', text: '' });
    try {
      await api('/sales', {
        method: 'POST',
        body: {
          product: form.product.trim(),
          quantitySold: Number(form.quantitySold),
          customerName: form.customerName.trim(),
        },
      });
      setForm({ product: '', quantitySold: 1, customerName: '' });
      setMsg({ type: 'success', text: 'Sale recorded and stock updated.' });
      reload();
    } catch (err) {
      setMsg({ type: 'error', text: err.message });
    } finally {
      setBusy(false);
    }
  }

  const columns = [
    { key: 'product', label: 'Product', render: (r) => label(pick(r, 'product', 'productName')) },
    { key: 'quantitySold', label: 'Qty', render: (r) => r.quantitySold ?? '—' },
    { key: 'customerName', label: 'Customer', render: (r) => r.customerName || '—' },
    {
      key: 'revenue',
      label: 'Revenue',
      render: (r) => {
        const v = pick(r, 'revenue', 'totalAmount', 'totalPrice', 'total');
        return v === undefined ? '—' : naira(v);
      },
    },
    {
      key: 'profit',
      label: 'Profit',
      render: (r) => (r.profit === undefined ? '—' : naira(r.profit)),
    },
    { key: 'soldBy', label: 'Sold by', render: (r) => label(pick(r, 'soldBy', 'staff', 'user', 'createdBy')) },
    { key: 'createdAt', label: 'Date', render: (r) => fmtValue('createdAt', pick(r, 'createdAt', 'date')) },
  ];

  return (
    <>
      <PageHead title="Sales" subtitle="Record a sale — revenue, profit and stock are calculated for you" />

      <section className="card">
        <h3>Record a sale</h3>
        <Alert type={msg.type} onClose={() => setMsg({ ...msg, text: '' })}>
          {msg.text}
        </Alert>
        <form className="inline-form" onSubmit={submit}>
          <label className="field">
            <span>Product name</span>
            <input
              required
              placeholder="e.g. iphone"
              value={form.product}
              onChange={(e) => setForm({ ...form, product: e.target.value })}
            />
          </label>
          <label className="field narrow">
            <span>Quantity</span>
            <input
              type="number"
              min="1"
              required
              value={form.quantitySold}
              onChange={(e) => setForm({ ...form, quantitySold: e.target.value })}
            />
          </label>
          <label className="field">
            <span>Customer</span>
            <input
              required
              value={form.customerName}
              onChange={(e) => setForm({ ...form, customerName: e.target.value })}
            />
          </label>
          <button className="btn primary" disabled={busy}>
            {busy ? 'Saving…' : 'Record sale'}
          </button>
        </form>
      </section>

      <Alert>{error}</Alert>
      <section className="card flush spaced">
        <div className="card-head">
          <h3>Sales history</h3>
        </div>
        {loading ? <Spinner /> : <Table rows={rows} columns={columns} />}
      </section>
    </>
  );
}
