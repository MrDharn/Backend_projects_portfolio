import { useState } from 'react';
import { api, items } from '../api';
import { Alert, PageHead, Spinner, Table } from '../components/ui';
import useFetch from '../components/useFetch';

export default function Stock() {
  const products = useFetch('/products');
  const history = useFetch('/stock/history');
  const [form, setForm] = useState({ productId: '', quantity: 1 });
  const [msg, setMsg] = useState({ type: 'error', text: '' });
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setMsg({ type: 'error', text: '' });
    try {
      await api('/stock/restock', {
        method: 'POST',
        body: { productId: form.productId, quantity: Number(form.quantity) },
      });
      setForm({ productId: '', quantity: 1 });
      setMsg({ type: 'success', text: 'Product restocked.' });
      products.reload();
      history.reload();
    } catch (err) {
      setMsg({ type: 'error', text: err.message });
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <PageHead title="Stock" subtitle="Restock products and review stock movements" />

      <section className="card">
        <h3>Restock a product</h3>
        <Alert type={msg.type} onClose={() => setMsg({ ...msg, text: '' })}>
          {msg.text}
        </Alert>
        <form className="inline-form" onSubmit={submit}>
          <label className="field">
            <span>Product</span>
            <select
              required
              value={form.productId}
              onChange={(e) => setForm({ ...form, productId: e.target.value })}
            >
              <option value="">Select a product…</option>
              {items(products.data).map((p) => (
                <option key={p._id} value={p._id}>
                  {p.productName} (in stock: {p.quantity})
                </option>
              ))}
            </select>
          </label>
          <label className="field narrow">
            <span>Quantity to add</span>
            <input
              type="number"
              min="1"
              required
              value={form.quantity}
              onChange={(e) => setForm({ ...form, quantity: e.target.value })}
            />
          </label>
          <button className="btn primary" disabled={busy}>
            {busy ? 'Saving…' : 'Restock'}
          </button>
        </form>
      </section>

      <Alert>{history.error}</Alert>
      <section className="card flush spaced">
        <div className="card-head">
          <h3>Stock movement history</h3>
        </div>
        {history.loading ? (
          <Spinner />
        ) : (
          <Table rows={items(history.data)} />
        )}
      </section>
    </>
  );
}
