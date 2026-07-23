import 'dotenv/config';
import { connectDB } from './config/db.js';
import User from './models/User.js';
import Listing from './models/Listing.js';

const samples = [
  {
    title: 'Mechanical Keyboard — Gateron Brown',
    description: 'Compact 75% board with PBT keycaps. Lightly used, no shine.',
    price: 89,
    category: 'electronics',
    condition: 'like-new',
    images: [
      'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=800&q=80',
    ],
  },
  {
    title: 'Vintage Denim Jacket',
    description: 'Size M, washed once. Perfect for layering.',
    price: 45,
    category: 'fashion',
    condition: 'good',
    images: ['https://images.unsplash.com/photo-1576871337632-b9aef4a17ab9?w=800&q=80'],
  },
  {
    title: 'Ceramic Pour-Over Set',
    description: 'Dripper + carafe bundle. Includes 100 filters.',
    price: 32,
    category: 'home',
    condition: 'new',
    images: ['https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=800&q=80'],
  },
];

async function seed() {
  await connectDB(process.env.MONGODB_URI);
  await User.deleteMany({});
  await Listing.deleteMany({});

  const admin = await User.create({
    name: 'Market Admin',
    email: 'admin@market.local',
    password: 'admin123',
    role: 'admin',
  });

  const seller = await User.create({
    name: 'Alex Rivera',
    email: 'seller@market.local',
    password: 'seller123',
    role: 'user',
  });

  const buyer = await User.create({
    name: 'Jordan Lee',
    email: 'buyer@market.local',
    password: 'buyer123',
    role: 'user',
  });

  for (const s of samples) {
    await Listing.create({ ...s, seller: seller._id });
  }

  console.log('Seed complete');
  console.log('Admin:', admin.email, '/ admin123');
  console.log('Seller:', seller.email, '/ seller123');
  console.log('Buyer:', buyer.email, '/ buyer123');
  process.exit(0);
}

seed().catch((e) => {
  console.error(e);
  process.exit(1);
});
