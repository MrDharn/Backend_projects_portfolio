import { useState } from 'react';
import CrudPage from '../components/CrudPage';
import { label, naira } from '../format';

const fields = [
  { name: 'productName', label: 'Product name', required: true },
  { name: 'category', label: 'Category', type: 'select', optionsFrom: '/categories', required: true },
  { name: 'description', label: 'Description', type: 'textarea' },
  { name: 'quantity', label: 'Quantity in stock', type: 'number', required: true },
  { name: 'costPrice', label: 'Cost price (₦)', type: 'number', required: true },
  { name: 'sellingPrice', label: 'Selling price (₦)', type: 'number', required: true },
  { name: 'supplier', label: 'Supplier', type: 'select', optionsFrom: '/suppliers' },
];

const columns = [
  { key: 'productName', label: 'Product', render: (r) => <strong>{r.productName}</strong> },
  { key: 'category', label: 'Category', render: (r) => label(r.category) },
  {
    key: 'quantity',
    label: 'Stock',
    render: (r) => (
      <span className={`pill ${r.quantity <= 5 ? 'warn' : 'ok'}`}>{r.quantity}</span>
    ),
  },
  { key: 'costPrice', label: 'Cost', render: (r) => naira(r.costPrice) },
  { key: 'sellingPrice', label: 'Selling', render: (r) => naira(r.sellingPrice) },
  { key: 'supplier', label: 'Supplier', render: (r) => label(r.supplier) },
];

export default function Products() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [lowStock, setLowStock] = useState(false);

  // Priority: low stock > search > category filter > all
  let listPath = '/products';
  if (lowStock) listPath = '/products/low-stock';
  else if (search.trim()) listPath = `/products/search?name=${encodeURIComponent(search.trim())}`;
  else if (category.trim()) listPath = `/products/filter?categorySearch=${encodeURIComponent(category.trim())}`;

  const toolbar = (
    <div className="toolbar">
      <input
        placeholder="Search by product name…"
        value={search}
        onChange={(e) => {
          setSearch(e.target.value);
          setLowStock(false);
        }}
      />
      <input
        placeholder="Filter by category…"
        value={category}
        onChange={(e) => {
          setCategory(e.target.value);
          setLowStock(false);
        }}
      />
      <label className="check">
        <input type="checkbox" checked={lowStock} onChange={(e) => setLowStock(e.target.checked)} />
        Low stock only
      </label>
    </div>
  );

  return (
    <CrudPage
      title="Products"
      subtitle="Manage your catalogue and stock levels"
      endpoint="/products"
      listPath={listPath}
      singular="Product"
      fields={fields}
      columns={columns}
      toolbar={toolbar}
    />
  );
}
