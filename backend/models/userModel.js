import mongoose from 'mongoose';

const addressSchema = new mongoose.Schema({
    street: { type: String, default: "" },
    city: { type: String, default: "" },
    state: { type: String, default: "" },
    zipcode: { type: String, default: "" },
    country: { type: String, default: "India" }
}, { _id: false });

const userSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    phone: { type: String, default: "" },
    address: { type: addressSchema, default: () => ({}) },
    cartData: { type: Object, default: {} }
}, { minimize: false });

const userModel = (mongoose.models && mongoose.models.user) || mongoose.model('user', userSchema);

export default userModel;
