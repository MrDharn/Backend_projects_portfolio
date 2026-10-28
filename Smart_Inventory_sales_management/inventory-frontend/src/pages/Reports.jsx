import { useState } from 'react';
import { Alert, DataView, PageHead, Spinner } from '../components/ui';
import useFetch from '../components/useFetch';

const today = () => new Date().toISOString().slice(0, 10);

const TABS = [
  { id: 'daily', label: 'Daily sales' },
  { id: 'best', label: 'Best selling' },
  { id: 'staff', label: 'Staff performance' },
];

export default function Reports() {
  const [tab, setTab] = useState('daily');
  const [date, setDate] = useState(today());

  const path =
    tab === 'daily'
      ? `/reports?date=${date}`
      : tab === 'best'
      ? '/reports/best-selling'
      : '/reports/staff-performance';

  const { data, loading, error } = useFetch(path);

  return (
    <>
      <PageHead title="Reports" subtitle="Sales, revenue and profit analytics" />

      <div className="tabs">
        {TABS.map((t) => (
          <button key={t.id} className={`tab ${tab === t.id ? 'active' : ''}`} onClick={() => setTab(t.id)}>
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'daily' && (
        <div className="toolbar">
          <label className="field inline">
            <span>Date</span>
            <input type="date" value={date} max={today()} onChange={(e) => setDate(e.target.value)} />
          </label>
        </div>
      )}

      <Alert>{error}</Alert>
      {loading ? <Spinner /> : <DataView data={data} />}
    </>
  );
}
