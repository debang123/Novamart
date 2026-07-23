import { Router } from 'express';
import Cart from '../models/Cart.js';
import Order from '../models/Order.js';
import { authRequired } from '../middleware/auth.js';

const router = Router();

router.post('/checkout', authRequired, async (req, res) => {
  const cart = await Cart.findOne({ user: req.userId }).populate('items.listing');
  if (!cart || cart.items.length === 0) {
    return res.status(400).json({ message: 'Cart is empty' });
  }

  const validItems = cart.items.filter((i) => i.listing && !i.listing.isHidden);
  if (validItems.length === 0) {
    return res.status(400).json({ message: 'No valid items to checkout' });
  }

  const orderItems = validItems.map((i) => ({
    listing: i.listing._id,
    title: i.listing.title,
    price: i.listing.price,
    quantity: i.quantity,
    image: i.listing.images?.[0] || '',
  }));

  const total = orderItems.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const mockPaymentRef = `MOCK-${Date.now()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;

  const order = await Order.create({
    user: req.userId,
    items: orderItems,
    total,
    paymentStatus: 'mock_paid',
    mockPaymentRef,
  });

  cart.items = [];
  await cart.save();

  res.status(201).json({
    message: 'Mock payment successful',
    order,
  });
});

router.get('/', authRequired, async (req, res) => {
  const orders = await Order.find({ user: req.userId }).sort({ createdAt: -1 });
  res.json({ orders });
});

export default router;
