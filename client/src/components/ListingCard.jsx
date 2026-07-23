import { Link } from 'react-router-dom';
import { imageSrc } from '../lib/api';

const categoryLabels = {
  electronics: 'Electronics',
  fashion: 'Fashion',
  home: 'Home',
  books: 'Books',
  sports: 'Sports',
  other: 'Other',
};

export default function ListingCard({ listing }) {
  const img = imageSrc(listing.images?.[0]);

  return (
    <Link
      to={`/listing/${listing._id}`}
      className="listing-card group glass block overflow-hidden rounded-2xl transition hover:border-teal-500/40 hover:shadow-lg hover:shadow-teal-500/5"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-zinc-900">
        <img
          src={img}
          alt={listing.title}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
        <span className="absolute left-3 top-3 rounded-full bg-black/60 px-2.5 py-1 text-xs font-medium capitalize backdrop-blur">
          {categoryLabels[listing.category] || listing.category}
        </span>
      </div>
      <div className="p-4">
        <h3 className="line-clamp-1 font-semibold text-zinc-50 group-hover:text-[var(--color-accent)]">
          {listing.title}
        </h3>
        <p className="mt-1 line-clamp-2 text-sm text-[var(--color-muted)]">{listing.description}</p>
        <div className="mt-3 flex items-center justify-between">
          <span className="font-display text-lg font-bold text-[var(--color-accent)]">
            ${listing.price.toFixed(2)}
          </span>
          <span className="text-xs text-zinc-500">{listing.seller?.name}</span>
        </div>
      </div>
    </Link>
  );
}
