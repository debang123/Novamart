import { Router } from 'express';
import { body, validationResult } from 'express-validator';
import Cart from '../models/Cart.js';
import Listing from '../models/Listing.js';
import { authRequired } from '../middleware/auth.js';

const router = Router();

async function getOrCreateCart(userId) {
  let cart = await Cart.findOne({ user: userId }).populate({
    path: 'items.listing',
    populate: { path: 'seller', select: 'name email' },
  });
  if (!cart) {
    cart = await Cart.create({ user: userId, items: [] });
    await cart.populate({
      path: 'items.listing',
      populate: { path: 'seller', select: 'name email' },
    });
  }
  return cart;
}

function visibleItems(cart) {
  return cart.items.filter((item) => item.listing && !item.listing.isHidden);
}

router.get('/', authRequired, async (req, res) => {
  const cart = await getOrCreateCart(req.userId);
  cart.items = visibleItems(cart);
  res.json({ cart });
});

router.post(
  '/items',
  authRequired,
  body('listingId').notEmpty(),
  body('quantity').optional().isInt({ min: 1 }),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: 'Invalid input', errors: errors.array() });
    }
    const listing = await Listing.findById(req.body.listingId);
    if (!listing || listing.isHidden) {
      return res.status(404).json({ message: 'Listing not available' });
    }
    if (listing.seller.toString() === req.userId) {
      return res.status(400).json({ message: 'Cannot add your own listing to cart' });
    }
    const cart = await getOrCreateCart(req.userId);
    const qty = Number(req.body.quantity) || 1;
    const existing = cart.items.find((i) => i.listing._id.toString() === listing._id.toString());
    if (existing) existing.quantity += qty;
    else cart.items.push({ listing: listing._id, quantity: qty });
    await cart.save();
    await cart.populate({
      path: 'items.listing',
      populate: { path: 'seller', select: 'name email' },
    });
    cart.items = visibleItems(cart);
    res.json({ cart });
  }
);

router.patch(
  '/items/:listingId',
  authRequired,
  body('quantity').isInt({ min: 1 }),
  async (req, res) => {
    const cart = await getOrCreateCart(req.userId);
    const item = cart.items.find((i) => i.listing?._id?.toString() === req.params.listingId);
    if (!item) return res.status(404).json({ message: 'Item not in cart' });
    item.quantity = req.body.quantity;
    await cart.save();
    await cart.populate({
      path: 'items.listing',
      populate: { path: 'seller', select: 'name email' },
    });
    cart.items = visibleItems(cart);
    res.json({ cart });
  }
);

router.delete('/items/:listingId', authRequired, async (req, res) => {
  const cart = await getOrCreateCart(req.userId);
  cart.items = cart.items.filter((i) => i.listing?._id?.toString() !== req.params.listingId);
  await cart.save();
  await cart.populate({
    path: 'items.listing',
    populate: { path: 'seller', select: 'name email' },
  });
  res.json({ cart });
});

export default router;
