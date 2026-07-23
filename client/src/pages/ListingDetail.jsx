import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import gsap from 'gsap';
import api, { imageSrc } from '../lib/api';
import { useAuth } from '../context/AuthContext';

export default function ListingDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const panelRef = useRef(null);
  const [listing, setListing] = useState(null);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [msgStatus, setMsgStatus] = useState('');
  const [cartStatus, setCartStatus] = useState('');

  useEffect(() => {
    api
      .get(`/listings/${id}`)
      .then((res) => setListing(res.data.listing))
      .catch(() => setError('Listing not found or hidden'));
  }, [id]);

  useEffect(() => {
    if (!listing || !panelRef.current) return;
    gsap.from(panelRef.current, {
      y: 30,
      opacity: 0,
      duration: 0.7,
      ease: 'power3.out',
    });
  }, [listing]);

  async function addToCart() {
    if (!user) {
      navigate('/login', { state: { from: { pathname: `/listing/${id}` } } });
      return;
    }
    setCartStatus('');
    try {
      await api.post('/cart/items', { listingId: id });
      setCartStatus('Added to cart');
    } catch (err) {
      setCartStatus(err.response?.data?.message || 'Could not add to cart');
    }
  }

  async function contactSeller(e) {
    e.preventDefault();
    if (!user) {
      navigate('/login');
      return;
    }
    setMsgStatus('');
    try {
      await api.post('/messages', { listingId: id, body: message });
      setMsgStatus('Message sent to seller');
      setMessage('');
    } catch (err) {
      setMsgStatus(err.response?.data?.message || 'Failed to send');
    }
  }

  if (error) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-16 text-center">
        <p className="text-[var(--color-muted)]">{error}</p>
        <Link to="/" className="btn-primary mt-6 inline-flex">
          Back home
        </Link>
      </div>
    );
  }

  if (!listing) {
    return <p className="py-20 text-center text-[var(--color-muted)]">Loading…</p>;
  }

  const img = imageSrc(listing.images?.[0]);
  const sellerId = listing.seller?._id ?? listing.seller;
  const isOwner = user && sellerId && String(user.id) === String(sellerId);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <Link to="/" className="text-sm text-[var(--color-muted)] hover:text-zinc-200">
        ← Back to browse
      </Link>
      <div ref={panelRef} className="mt-6 grid gap-8 lg:grid-cols-2">
        <div className="overflow-hidden rounded-2xl border border-[var(--color-border)]">
          <img src={img} alt={listing.title} className="aspect-square w-full object-cover" />
        </div>
        <div>
          <p className="text-sm capitalize text-[var(--color-accent)]">{listing.category}</p>
          <h1 className="font-display mt-2 text-3xl font-bold">{listing.title}</h1>
          <p className="mt-4 text-[var(--color-muted)]">{listing.description}</p>
          <p className="font-display mt-6 text-4xl font-bold text-[var(--color-accent)]">
            ${listing.price.toFixed(2)}
          </p>
          <p className="mt-2 text-sm text-zinc-500">
            Condition: <span className="capitalize text-zinc-300">{listing.condition}</span> · Seller:{' '}
            {listing.seller?.name}
          </p>

          {!isOwner && (
            <div className="mt-8 flex flex-wrap gap-3">
              <button type="button" onClick={addToCart} className="btn-primary">
                Add to cart
              </button>
              {cartStatus && <span className="self-center text-sm text-teal-300">{cartStatus}</span>}
            </div>
          )}

          {!isOwner && (
            <form onSubmit={contactSeller} className="glass mt-8 rounded-2xl p-5">
              <h2 className="font-semibold">Contact seller</h2>
              <textarea
                required
                rows={4}
                className="input-field mt-3 resize-none"
                placeholder="Ask about shipping, pickup, or condition…"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />
              <button type="submit" className="btn-ghost mt-3">
                Send message
              </button>
              {msgStatus && <p className="mt-2 text-sm text-teal-300">{msgStatus}</p>}
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
