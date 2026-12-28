import mongoose from 'mongoose';

const productSchema = new mongoose.Schema({
    name: { type: String, required: true },
    description: { type: String, required: true },
    price: { type: Number, required: true },
    image: { type: [String], required: true },
    sizes: { type: [String], required: true },
    category: { type: String, required: true },
    subCategory: { type: String, default: "" },
    bestseller: { type: Boolean, default: false },
    discount: { type: Number, default: 0 },
    date: { type: Date, default: Date.now }
});

const productModel = (mongoose.models && mongoose.models.product) || mongoose.model('product', productSchema);

export default productModel;
