import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../lib/api';

const categories = ['electronics', 'fashion', 'home', 'books', 'sports', 'other'];
const conditions = ['new', 'like-new', 'good', 'fair'];

export default function CreateListing() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: '',
    description: '',
    price: '',
    category: 'electronics',
    condition: 'good',
  });
  const [images, setImages] = useState([]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  function update(key, value) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const body = new FormData();
      Object.entries(form).forEach(([k, v]) => body.append(k, v));
      images.forEach((file) => body.append('images', file));
      const { data } = await api.post('/listings', body, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      navigate(`/listing/${data.listing._id}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create listing');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-xl px-4 py-10">
      <h1 className="font-display text-3xl font-bold">Create a listing</h1>
      <p className="mt-2 text-[var(--color-muted)]">Upload up to 5 images. First image is the cover.</p>
      <form onSubmit={handleSubmit} className="glass mt-8 space-y-4 rounded-2xl p-6">
        {error && <p className="rounded-lg bg-rose-500/10 px-3 py-2 text-sm text-rose-300">{error}</p>}
        <div>
          <label className="mb-1 block text-sm text-zinc-400">Title</label>
          <input required className="input-field" value={form.title} onChange={(e) => update('title', e.target.value)} />
        </div>
        <div>
          <label className="mb-1 block text-sm text-zinc-400">Description</label>
          <textarea
            required
            rows={4}
            className="input-field resize-none"
            value={form.description}
            onChange={(e) => update('description', e.target.value)}
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm text-zinc-400">Price ($)</label>
            <input
              type="number"
              min="0"
              step="0.01"
              required
              className="input-field"
              value={form.price}
              onChange={(e) => update('price', e.target.value)}
            />
          </div>
          <div>
            <label className="mb-1 block text-sm text-zinc-400">Category</label>
            <select className="input-field" value={form.category} onChange={(e) => update('category', e.target.value)}>
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div>
          <label className="mb-1 block text-sm text-zinc-400">Condition</label>
          <select className="input-field" value={form.condition} onChange={(e) => update('condition', e.target.value)}>
            {conditions.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-sm text-zinc-400">Images</label>
          <input
            type="file"
            accept="image/*"
            multiple
            className="block w-full text-sm text-zinc-400 file:mr-4 file:rounded-lg file:border-0 file:bg-teal-600 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white"
            onChange={(e) => setImages(Array.from(e.target.files || []).slice(0, 5))}
          />
        </div>
        <button type="submit" disabled={busy} className="btn-primary w-full">
          {busy ? 'Publishing…' : 'Publish listing'}
        </button>
      </form>
    </div>
  );
}
