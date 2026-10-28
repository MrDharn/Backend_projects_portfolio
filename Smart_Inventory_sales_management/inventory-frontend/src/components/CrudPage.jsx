import { useEffect, useState } from 'react';
import { api, items } from '../api';
import { useAuth } from '../AuthContext';
import { idOf, label } from '../format';
import useFetch from './useFetch';
import { Alert, Modal, PageHead, Spinner, Table } from './ui';

/*
 * Generic list + create/edit/delete page.
 * props:
 *  title, subtitle, endpoint ('/categories'), listPath (defaults to endpoint)
 *  fields: [{ name, label, type: text|number|textarea|select, required, optionsFrom: '/categories' }]
 *  columns: table columns
 *  toolbar: extra JSX shown above the table
 */
export default function CrudPage({ title, subtitle, endpoint, listPath, fields, columns, toolbar, singular }) {
  const { isAdmin } = useAuth();
  const { data, loading, error, reload } = useFetch(listPath || endpoint);
  const [editing, setEditing] = useState(null); // null | 'new' | row
  const [form, setForm] = useState({});
  const [options, setOptions] = useState({});
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState({ type: 'error', text: '' });

  const rows = items(data);

  // Load dropdown options (e.g. categories/suppliers for the product form)
  useEffect(() => {
    fields
      .filter((f) => f.type === 'select')
      .forEach(async (f) => {
        try {
          const res = await api(f.optionsFrom);
          setOptions((o) => ({ ...o, [f.name]: items(res) }));
        } catch {
          /* ignore - select will just be empty */
        }
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function openNew() {
    setForm({});
    setEditing('new');
    setMsg({ type: 'error', text: '' });
  }

  function openEdit(row) {
    const f = {};
    fields.forEach((fld) => {
      const v = row[fld.name];
      f[fld.name] = fld.type === 'select' ? idOf(v) : v ?? '';
    });
    setForm(f);
    setEditing(row);
    setMsg({ type: 'error', text: '' });
  }

  async function save(e) {
    e.preventDefault();
    setSaving(true);
    setMsg({ type: 'error', text: '' });
    const body = {};
    fields.forEach((f) => {
      const v = form[f.name];
      if (v === '' || v === undefined) return;
      body[f.name] = f.type === 'number' ? Number(v) : v;
    });
    try {
      if (editing === 'new') await api(endpoint, { method: 'POST', body });
      else await api(`${endpoint}/${editing._id}`, { method: 'PATCH', body });
      setEditing(null);
      setMsg({ type: 'success', text: `${singular} saved.` });
      reload();
    } catch (err) {
      setMsg({ type: 'error', text: err.message });
    } finally {
      setSaving(false);
    }
  }

  async function remove(row) {
    if (!window.confirm(`Delete this ${singular.toLowerCase()}? This cannot be undone.`)) return;
    try {
      await api(`${endpoint}/${row._id}`, { method: 'DELETE' });
      setMsg({ type: 'success', text: `${singular} deleted.` });
      reload();
    } catch (err) {
      setMsg({ type: 'error', text: err.message });
    }
  }

  return (
    <>
      <PageHead title={title} subtitle={subtitle}>
        <button className="btn primary" onClick={openNew}>
          + New {singular}
        </button>
      </PageHead>

      <Alert type={msg.type} onClose={() => setMsg({ ...msg, text: '' })}>
        {!editing && msg.text}
      </Alert>
      <Alert>{error}</Alert>
      {toolbar}

      <section className="card flush">
        {loading ? (
          <Spinner />
        ) : (
          <Table
            rows={rows}
            columns={columns}
            actions={(row) => (
              <>
                <button className="btn small" onClick={() => openEdit(row)}>
                  Edit
                </button>
                {isAdmin && (
                  <button className="btn small danger" onClick={() => remove(row)}>
                    Delete
                  </button>
                )}
              </>
            )}
          />
        )}
      </section>

      {editing && (
        <Modal
          title={editing === 'new' ? `New ${singular}` : `Edit ${singular}`}
          onClose={() => setEditing(null)}
        >
          <form onSubmit={save} className="form">
            <Alert>{msg.text}</Alert>
            {fields.map((f) => (
              <label key={f.name} className="field">
                <span>{f.label}</span>
                {f.type === 'textarea' ? (
                  <textarea
                    rows={3}
                    value={form[f.name] ?? ''}
                    required={f.required}
                    onChange={(e) => setForm({ ...form, [f.name]: e.target.value })}
                  />
                ) : f.type === 'select' ? (
                  <select
                    value={form[f.name] ?? ''}
                    required={f.required}
                    onChange={(e) => setForm({ ...form, [f.name]: e.target.value })}
                  >
                    <option value="">Select…</option>
                    {(options[f.name] || []).map((o) => (
                      <option key={o._id} value={o._id}>
                        {label(o)}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    type={f.type === 'number' ? 'number' : f.type || 'text'}
                    min={f.type === 'number' ? 0 : undefined}
                    value={form[f.name] ?? ''}
                    required={f.required}
                    onChange={(e) => setForm({ ...form, [f.name]: e.target.value })}
                  />
                )}
              </label>
            ))}
            <div className="form-actions">
              <button type="button" className="btn" onClick={() => setEditing(null)}>
                Cancel
              </button>
              <button className="btn primary" disabled={saving}>
                {saving ? 'Saving…' : 'Save'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}
