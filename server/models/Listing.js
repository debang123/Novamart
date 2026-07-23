import mongoose from 'mongoose';

const listingSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0 },
    category: {
      type: String,
      required: true,
      enum: ['electronics', 'fashion', 'home', 'books', 'sports', 'other'],
    },
    condition: {
      type: String,
      enum: ['new', 'like-new', 'good', 'fair'],
      default: 'good',
    },
    images: [{ type: String }],
    seller: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    isHidden: { type: Boolean, default: false },
  },
  { timestamps: true }
);

listingSchema.index({ title: 'text', description: 'text' });
listingSchema.index({ category: 1, price: 1 });

export default mongoose.model('Listing', listingSchema);
