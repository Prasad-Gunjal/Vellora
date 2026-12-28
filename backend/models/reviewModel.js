import mongoose from 'mongoose';

const reviewSchema = new mongoose.Schema({
    productId: { type: String, required: true, index: true },
    userId: { type: String, required: true },
    name: { type: String, required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    title: { type: String, default: "" },
    comment: { type: String, required: true },
    images: { type: [String], default: [] },
    verifiedPurchase: { type: Boolean, default: false },
    createdAt: { type: Date, default: Date.now },
});

const reviewModel = (mongoose.models && mongoose.models.review) || mongoose.model('review', reviewSchema);

export default reviewModel;
