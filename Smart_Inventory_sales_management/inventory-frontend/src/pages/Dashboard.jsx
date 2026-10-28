import { items } from '../api';
import { DataView, Alert, PageHead, Spinner, Table } from '../components/ui';
import { label, naira } from '../format';
import useFetch from '../components/useFetch';

export default function Dashboard() {
  const overview = useFetch('/reports/overview');
  const low = useFetch('/products/low-stock');
  const lowItems = items(low.data);

  return (
    <>
      <PageHead title="Dashboard" subtitle="Business overview at a glance">
        <button
          className="btn"
          onClick={() => {
            overview.reload();
            low.reload();
          }}
        >
          Refresh
        </button>
      </PageHead>

      <Alert>{overview.error}</Alert>
      {overview.loading ? <Spinner /> : <DataView data={overview.data} />}

      <section className="card flush spaced">
        <div className="card-head">
          <h3>Low stock alerts</h3>
          <span className="pill warn">{lowItems.length}</span>
        </div>
        {low.error && <Alert>{low.error}</Alert>}
        {low.loading ? (
          <Spinner />
        ) : lowItems.length === 0 ? (
          <div className="empty">All products are well stocked. 🎉</div>
        ) : (
          <Table
            rows={lowItems}
            columns={[
              { key: 'productName', label: 'Product', render: (r) => <strong>{r.productName}</strong> },
              { key: 'category', label: 'Category', render: (r) => label(r.category) },
              { key: 'quantity', label: 'Left', render: (r) => <span className="pill warn">{r.quantity}</span> },
              { key: 'sellingPrice', label: 'Price', render: (r) => naira(r.sellingPrice) },
            ]}
          />
        )}
      </section>
    </>
  );
}
