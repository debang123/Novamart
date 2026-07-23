import { Router } from 'express';
import { body, validationResult } from 'express-validator';
import Message from '../models/Message.js';
import Listing from '../models/Listing.js';
import { authRequired } from '../middleware/auth.js';

const router = Router();

router.post(
  '/',
  authRequired,
  body('listingId').notEmpty(),
  body('body').trim().notEmpty().isLength({ max: 2000 }),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: 'Invalid input', errors: errors.array() });
    }
    const listing = await Listing.findById(req.body.listingId);
    if (!listing || listing.isHidden) {
      return res.status(404).json({ message: 'Listing not found' });
    }
    if (listing.seller.toString() === req.userId) {
      return res.status(400).json({ message: 'Cannot message yourself' });
    }
    const message = await Message.create({
      listing: listing._id,
      from: req.userId,
      to: listing.seller,
      body: req.body.body,
    });
    await message.populate([
      { path: 'from', select: 'name email' },
      { path: 'to', select: 'name email' },
      { path: 'listing', select: 'title' },
    ]);
    res.status(201).json({ message: message });
  }
);

router.get('/inbox', authRequired, async (req, res) => {
  const messages = await Message.find({ to: req.userId })
    .populate('from', 'name email')
    .populate('listing', 'title')
    .sort({ createdAt: -1 })
    .limit(50);
  res.json({ messages });
});

router.get('/sent', authRequired, async (req, res) => {
  const messages = await Message.find({ from: req.userId })
    .populate('to', 'name email')
    .populate('listing', 'title')
    .sort({ createdAt: -1 })
    .limit(50);
  res.json({ messages });
});

export default router;
