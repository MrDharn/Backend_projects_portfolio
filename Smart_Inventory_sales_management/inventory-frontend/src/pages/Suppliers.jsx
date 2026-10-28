import CrudPage from '../components/CrudPage';
import { pick } from '../format';

// NOTE: field names are a guess at your Supplier schema. Adjust to match your model.
const fields = [
  { name: 'name', label: 'Supplier name', required: true },
  { name: 'email', label: 'Email', type: 'email' },
  { name: 'phone', label: 'Phone' },
  { name: 'address', label: 'Address', type: 'textarea' },
];

const columns = [
  { key: 'name', label: 'Name', render: (r) => pick(r, 'name', 'supplierName', 'companyName') ?? '—' },
  { key: 'email', label: 'Email', render: (r) => r.email || '—' },
  { key: 'phone', label: 'Phone', render: (r) => pick(r, 'phone', 'phoneNumber') ?? '—' },
  { key: 'address', label: 'Address', render: (r) => r.address || '—' },
];

export default function Suppliers() {
  return (
    <CrudPage
      title="Suppliers"
      subtitle="Who you buy stock from"
      endpoint="/suppliers"
      singular="Supplier"
      fields={fields}
      columns={columns}
    />
  );
}
