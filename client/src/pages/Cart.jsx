import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import api, { imageSrc } from '../lib/api';

export default function CartPage() {
  const [cart, setCart] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [checkoutMsg, setCheckoutMsg] = useState('');
  const [busy, setBusy] = useState(false);

  async function load() {
    setLoading(true);
    try {
      const [cartRes, ordersRes] = await Promise.all([api.get('/cart'), api.get('/orders')]);
      setCart(cartRes.data.cart);
      setOrders(ordersRes.data.orders);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  useEffect(() => {
    if (!cart?.items?.length) return;
    gsap.from('.cart-row', { x: -16, opacity: 0, stagger: 0.08, duration: 0.45, ease: 'power2.out' });
  }, [cart]);

  const items = cart?.items || [];
  const total = items.reduce((s, i) => s + (i.listing?.price || 0) * i.quantity, 0);

  async function updateQty(listingId, quantity) {
    const { data } = await api.patch(`/cart/items/${listingId}`, { quantity });
    setCart(data.cart);
  }

  async function removeItem(listingId) {
    const { data } = await api.delete(`/cart/items/${listingId}`);
    setCart(data.cart);
  }

  async function checkout() {
    setCheckoutMsg('');
    setBusy(true);
    try {
      const { data } = await api.post('/orders/checkout');
      setCheckoutMsg(`Mock payment OK — ref ${data.order.mockPaymentRef}`);
      await load();
    } catch (err) {
      setCheckoutMsg(err.response?.data?.message || 'Checkout failed');
    } finally {
      setBusy(false);
    }
  }

  if (loading) {
    return <p className="py-20 text-center text-[var(--color-muted)]">Loading cart…</p>;
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="font-display text-3xl font-bold">Your cart</h1>
      {items.length === 0 ? (
        <p className="mt-6 text-[var(--color-muted)]">
          Cart is empty. <Link to="/" className="text-[var(--color-accent)] hover:underline">Browse listings</Link>
        </p>
      ) : (
        <div className="mt-8 space-y-4">
          {items.map((item) => {
            const l = item.listing;
            if (!l) return null;
            return (
              <div
                key={l._id}
                className="cart-row glass flex flex-col gap-4 rounded-2xl p-4 sm:flex-row sm:items-center"
              >
                <img
                  src={imageSrc(l.images?.[0])}
                  alt=""
                  className="h-24 w-24 rounded-xl object-cover"
                />
                <div className="flex-1">
                  <Link to={`/listing/${l._id}`} className="font-semibold hover:text-[var(--color-accent)]">
                    {l.title}
                  </Link>
                  <p className="text-sm text-[var(--color-muted)]">${l.price.toFixed(2)} each</p>
                </div>
                <input
                  type="number"
                  min={1}
                  value={item.quantity}
                  onChange={(e) => updateQty(l._id, Number(e.target.value))}
                  className="input-field w-20 py-2 text-center"
                />
                <button type="button" onClick={() => removeItem(l._id)} className="text-sm text-rose-400 hover:underline">
                  Remove
                </button>
              </div>
            );
          })}
          <div className="glass flex flex-wrap items-center justify-between gap-4 rounded-2xl p-6">
            <p className="font-display text-2xl font-bold">${total.toFixed(2)}</p>
            <button type="button" disabled={busy} onClick={checkout} className="btn-primary">
              {busy ? 'Processing…' : 'Mock checkout'}
            </button>
          </div>
          {checkoutMsg && <p className="text-sm text-teal-300">{checkoutMsg}</p>}
        </div>
      )}

      {orders.length > 0 && (
        <section className="mt-14">
          <h2 className="font-display text-xl font-bold">Order history</h2>
          <ul className="mt-4 space-y-3">
            {orders.map((o) => (
              <li key={o._id} className="glass rounded-xl px-4 py-3 text-sm">
                <span className="text-[var(--color-muted)]">
                  {new Date(o.createdAt).toLocaleDateString()}
                </span>{' '}
                · ${o.total.toFixed(2)} · {o.mockPaymentRef}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
