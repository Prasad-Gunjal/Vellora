import mongoose from 'mongoose';

const adminSchema = new mongoose.Schema({
  email: String,
  name: String,
  password: String
});

const adminModel = mongoose.model("Admin", adminSchema);

export default adminModel;

