import CrudPage from '../components/CrudPage';
import { pick } from '../format';

// NOTE: field names (name, description) are a guess at your Category schema.
// If your model uses different names (e.g. categoryName), change `name` below.
const fields = [
  { name: 'name', label: 'Category name', required: true },
  { name: 'description', label: 'Description', type: 'textarea' },
];

const columns = [
  { key: 'name', label: 'Name', render: (r) => pick(r, 'name', 'categoryName', 'title') ?? '—' },
  { key: 'description', label: 'Description', render: (r) => r.description || '—' },
];

export default function Categories() {
  return (
    <CrudPage
      title="Categories"
      subtitle="Group your products"
      endpoint="/categories"
      singular="Category"
      fields={fields}
      columns={columns}
    />
  );
}
