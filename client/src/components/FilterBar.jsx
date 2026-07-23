const categories = [
  { value: 'all', label: 'All categories' },
  { value: 'electronics', label: 'Electronics' },
  { value: 'fashion', label: 'Fashion' },
  { value: 'home', label: 'Home' },
  { value: 'books', label: 'Books' },
  { value: 'sports', label: 'Sports' },
  { value: 'other', label: 'Other' },
];

const conditions = [
  { value: 'all', label: 'Any condition' },
  { value: 'new', label: 'New' },
  { value: 'like-new', label: 'Like new' },
  { value: 'good', label: 'Good' },
  { value: 'fair', label: 'Fair' },
];

const sorts = [
  { value: 'newest', label: 'Newest' },
  { value: 'price-asc', label: 'Price ↑' },
  { value: 'price-desc', label: 'Price ↓' },
];

export default function FilterBar({ filters, onChange }) {
  const set = (key, value) => onChange({ ...filters, [key]: value });

  return (
    <div className="glass grid gap-3 rounded-2xl p-4 md:grid-cols-2 lg:grid-cols-6">
      <input
        type="search"
        placeholder="Search listings…"
        className="input-field lg:col-span-2"
        value={filters.q}
        onChange={(e) => set('q', e.target.value)}
      />
      <select
        className="input-field"
        value={filters.category}
        onChange={(e) => set('category', e.target.value)}
      >
        {categories.map((c) => (
          <option key={c.value} value={c.value}>
            {c.label}
          </option>
        ))}
      </select>
      <select
        className="input-field"
        value={filters.condition}
        onChange={(e) => set('condition', e.target.value)}
      >
        {conditions.map((c) => (
          <option key={c.value} value={c.value}>
            {c.label}
          </option>
        ))}
      </select>
      <input
        type="number"
        min="0"
        placeholder="Min $"
        className="input-field"
        value={filters.minPrice}
        onChange={(e) => set('minPrice', e.target.value)}
      />
      <input
        type="number"
        min="0"
        placeholder="Max $"
        className="input-field"
        value={filters.maxPrice}
        onChange={(e) => set('maxPrice', e.target.value)}
      />
      <select
        className="input-field md:col-span-2 lg:col-span-1"
        value={filters.sort}
        onChange={(e) => set('sort', e.target.value)}
      >
        {sorts.map((s) => (
          <option key={s.value} value={s.value}>
            {s.label}
          </option>
        ))}
      </select>
    </div>
  );
}
