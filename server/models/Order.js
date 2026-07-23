import mongoose from 'mongoose';

const orderItemSchema = new mongoose.Schema({
  listing: { type: mongoose.Schema.Types.ObjectId, ref: 'Listing', required: true },
  title: String,
  price: Number,
  quantity: Number,
  image: String,
});

const orderSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    items: [orderItemSchema],
    total: { type: Number, required: true },
    paymentStatus: {
      type: String,
      enum: ['mock_paid', 'failed'],
      default: 'mock_paid',
    },
    mockPaymentRef: { type: String },
  },
  { timestamps: true }
);

export default mongoose.model('Order', orderSchema);
