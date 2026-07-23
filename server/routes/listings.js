import { Router } from 'express';
import { body, query, validationResult } from 'express-validator';
import Listing from '../models/Listing.js';
import { authRequired } from '../middleware/auth.js';
import { uploadListingImages } from '../middleware/upload.js';

const router = Router();

const publicFilter = { isHidden: false };

router.get(
  '/',
  query('q').optional().trim(),
  query('category').optional().trim(),
  query('minPrice').optional().isFloat({ min: 0 }),
  query('maxPrice').optional().isFloat({ min: 0 }),
  query('condition').optional().trim(),
  query('sort').optional().isIn(['newest', 'price-asc', 'price-desc']),
  async (req, res) => {
    const filter = { ...publicFilter };
    const { q, category, minPrice, maxPrice, condition, sort } = req.query;

    if (q) {
      filter.$text = { $search: q };
    }
    if (category && category !== 'all') filter.category = category;
    if (condition && condition !== 'all') filter.condition = condition;
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }

    let sortOpt = { createdAt: -1 };
    if (sort === 'price-asc') sortOpt = { price: 1 };
    if (sort === 'price-desc') sortOpt = { price: -1 };

    const listings = await Listing.find(filter)
      .populate('seller', 'name email')
      .sort(sortOpt)
      .limit(100);

    res.json({ listings });
  }
);

router.get('/mine', authRequired, async (req, res) => {
  const listings = await Listing.find({ seller: req.userId })
    .populate('seller', 'name email')
    .sort({ createdAt: -1 });
  res.json({ listings });
});

router.get('/:id', async (req, res) => {
  const listing = await Listing.findById(req.params.id).populate('seller', 'name email');
  if (!listing || listing.isHidden) {
    return res.status(404).json({ message: 'Listing not found' });
  }
  res.json({ listing });
});

router.post(
  '/',
  authRequired,
  uploadListingImages.array('images', 5),
  body('title').trim().notEmpty(),
  body('description').trim().notEmpty(),
  body('price').isFloat({ min: 0 }),
  body('category').isIn(['electronics', 'fashion', 'home', 'books', 'sports', 'other']),
  body('condition').optional().isIn(['new', 'like-new', 'good', 'fair']),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: 'Invalid input', errors: errors.array() });
    }
    const images = (req.files || []).map((f) => `/uploads/${f.filename}`);
    const listing = await Listing.create({
      title: req.body.title,
      description: req.body.description,
      price: Number(req.body.price),
      category: req.body.category,
      condition: req.body.condition || 'good',
      images,
      seller: req.userId,
    });
    await listing.populate('seller', 'name email');
    res.status(201).json({ listing });
  }
);

router.patch('/:id', authRequired, async (req, res) => {
  const listing = await Listing.findById(req.params.id);
  if (!listing) return res.status(404).json({ message: 'Listing not found' });
  if (listing.seller.toString() !== req.userId && req.userRole !== 'admin') {
    return res.status(403).json({ message: 'Not allowed' });
  }
  const { title, description, price, category, condition } = req.body;
  if (title) listing.title = title;
  if (description) listing.description = description;
  if (price != null) listing.price = Number(price);
  if (category) listing.category = category;
  if (condition) listing.condition = condition;
  await listing.save();
  await listing.populate('seller', 'name email');
  res.json({ listing });
});

router.delete('/:id', authRequired, async (req, res) => {
  const listing = await Listing.findById(req.params.id);
  if (!listing) return res.status(404).json({ message: 'Listing not found' });
  if (listing.seller.toString() !== req.userId && req.userRole !== 'admin') {
    return res.status(403).json({ message: 'Not allowed' });
  }
  await listing.deleteOne();
  res.json({ message: 'Listing deleted' });
});

export default router;
