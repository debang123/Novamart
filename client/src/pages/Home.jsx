import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import api from '../lib/api';
import FilterBar from '../components/FilterBar';
import ListingCard from '../components/ListingCard';

const defaultFilters = {
  q: '',
  category: 'all',
  condition: 'all',
  minPrice: '',
  maxPrice: '',
  sort: 'newest',
};

export default function Home() {
  const [filters, setFilters] = useState(defaultFilters);
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const heroRef = useRef(null);
  const gridRef = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.hero-line', {
        y: 40,
        opacity: 0,
        duration: 0.9,
        stagger: 0.12,
        ease: 'power3.out',
      });
      gsap.from('.hero-cta', {
        y: 20,
        opacity: 0,
        duration: 0.7,
        delay: 0.45,
        ease: 'power2.out',
      });
    }, heroRef);
    return () => ctx.revert();
  }, []);

  useEffect(() => {
    const t = setTimeout(async () => {
      setLoading(true);
      try {
        const params = {};
        if (filters.q) params.q = filters.q;
        if (filters.category !== 'all') params.category = filters.category;
        if (filters.condition !== 'all') params.condition = filters.condition;
        if (filters.minPrice) params.minPrice = filters.minPrice;
        if (filters.maxPrice) params.maxPrice = filters.maxPrice;
        if (filters.sort) params.sort = filters.sort;
        const { data } = await api.get('/listings', { params });
        setListings(data.listings);
      } catch {
        setListings([]);
      } finally {
        setLoading(false);
      }
    }, 300);
    return () => clearTimeout(t);
  }, [filters]);

  useEffect(() => {
    if (!gridRef.current || loading) return;
    const cards = gridRef.current.querySelectorAll('.listing-card');
    gsap.fromTo(
      cards,
      { y: 24, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.5, stagger: 0.06, ease: 'power2.out' }
    );
  }, [listings, loading]);

  return (
    <div>
      <section ref={heroRef} className="mx-auto max-w-6xl px-4 pb-10 pt-12 md:pt-16">
        <p className="hero-line text-sm font-medium uppercase tracking-widest text-[var(--color-accent)]">
          MERN mini marketplace
        </p>
        <h1 className="hero-line font-display mt-3 max-w-2xl text-4xl font-bold leading-tight text-zinc-50 md:text-5xl">
          Discover pre-loved gear from people you can actually message.
        </h1>
        <p className="hero-line mt-4 max-w-xl text-lg text-[var(--color-muted)]">
          Search, filter, cart checkout with mock payments, or contact sellers directly — moderated
          by admin when listings need a time-out.
        </p>
        <div className="hero-cta mt-8 flex flex-wrap gap-3">
          <a href="#browse" className="btn-primary">
            Browse listings
          </a>
        </div>
      </section>

      <section id="browse" className="mx-auto max-w-6xl px-4 pb-16">
        <FilterBar filters={filters} onChange={setFilters} />
        {loading ? (
          <p className="mt-10 text-center text-[var(--color-muted)]">Loading listings…</p>
        ) : listings.length === 0 ? (
          <p className="mt-10 text-center text-[var(--color-muted)]">No listings match your filters.</p>
        ) : (
          <div
            ref={gridRef}
            className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
          >
            {listings.map((l) => (
              <ListingCard key={l._id} listing={l} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
