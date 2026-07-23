import { useEffect, useState } from 'react';
import api, { imageSrc } from '../lib/api';

export default function Admin() {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');

  async function load() {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/listings');
      setListings(data.listings);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function toggleHide(listing, hide) {
    setMsg('');
    const path = hide ? 'hide' : 'show';
    try {
      await api.patch(`/admin/listings/${listing._id}/${path}`);
      setMsg(hide ? 'Listing hidden from marketplace' : 'Listing restored');
      await load();
    } catch (err) {
      setMsg(err.response?.data?.message || 'Action failed');
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="font-display text-3xl font-bold">Admin moderation</h1>
      <p className="mt-2 text-[var(--color-muted)]">Hide listings that break guidelines. Hidden items disappear from browse and cart.</p>
      {msg && <p className="mt-4 text-sm text-teal-300">{msg}</p>}
      {loading ? (
        <p className="mt-10 text-[var(--color-muted)]">Loading…</p>
      ) : (
        <div className="mt-8 overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="text-[var(--color-muted)]">
              <tr className="border-b border-[var(--color-border)]">
                <th className="pb-3 pr-4">Listing</th>
                <th className="pb-3 pr-4">Seller</th>
                <th className="pb-3 pr-4">Status</th>
                <th className="pb-3">Action</th>
              </tr>
            </thead>
            <tbody>
              {listings.map((l) => (
                <tr key={l._id} className="border-b border-[var(--color-border)]/60">
                  <td className="py-4 pr-4">
                    <div className="flex items-center gap-3">
                      <img src={imageSrc(l.images?.[0])} alt="" className="h-12 w-12 rounded-lg object-cover" />
                      <div>
                        <p className="font-medium">{l.title}</p>
                        <p className="text-xs text-zinc-500">${l.price.toFixed(2)}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 pr-4 text-zinc-400">{l.seller?.email}</td>
                  <td className="py-4 pr-4">
                    {l.isHidden ? (
                      <span className="rounded-full bg-rose-500/20 px-2 py-1 text-xs text-rose-300">Hidden</span>
                    ) : (
                      <span className="rounded-full bg-teal-500/20 px-2 py-1 text-xs text-teal-300">Live</span>
                    )}
                  </td>
                  <td className="py-4">
                    {l.isHidden ? (
                      <button type="button" className="btn-ghost py-1.5 text-xs" onClick={() => toggleHide(l, false)}>
                        Show
                      </button>
                    ) : (
                      <button
                        type="button"
                        className="rounded-xl bg-rose-600/80 px-3 py-1.5 text-xs font-semibold hover:bg-rose-600"
                        onClick={() => toggleHide(l, true)}
                      >
                        Hide
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
