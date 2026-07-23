import { Router } from 'express';
import Listing from '../models/Listing.js';
import { authRequired, adminRequired } from '../middleware/auth.js';

const router = Router();

router.use(authRequired, adminRequired);

router.get('/listings', async (_req, res) => {
  const listings = await Listing.find()
    .populate('seller', 'name email')
    .sort({ createdAt: -1 });
  res.json({ listings });
});

router.patch('/listings/:id/hide', async (req, res) => {
  const listing = await Listing.findById(req.params.id);
  if (!listing) return res.status(404).json({ message: 'Listing not found' });
  listing.isHidden = true;
  await listing.save();
  res.json({ listing, message: 'Listing hidden from marketplace' });
});

router.patch('/listings/:id/show', async (req, res) => {
  const listing = await Listing.findById(req.params.id);
  if (!listing) return res.status(404).json({ message: 'Listing not found' });
  listing.isHidden = false;
  await listing.save();
  res.json({ listing, message: 'Listing visible again' });
});

export default router;
