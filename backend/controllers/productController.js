import productModel from "../models/productModel.js";
import fs from 'fs';

import dotenv from 'dotenv';
dotenv.config();
import cloudinary from '../config/cloudinary.js';

// Add product item



const addProduct = async (req, res) => {
  try {

    const images = [];

    // Loop through available fields in req.files
    for (const field in req.files) {
      for (const file of req.files[field]) {
        const result = await cloudinary.uploader.upload(file.path, {
          folder: "products", // Optional: put all images inside "products" folder on Cloudinary
        });
        images.push(result.secure_url); // Save Cloudinary image URL
      }
    }

    if (images.length === 0) {
      return res.status(400).json({ message: "At least one image is required." });
    }

    const { name, description, price, category, subCategory, bestseller, discount } = req.body;

    // Validate required text fields
    if (!name || !description || !price || !category) {
      return res.status(400).json({ message: "All fields are required." });
    }

    const sizes = Array.isArray(req.body.sizes)
      ? req.body.sizes
      : JSON.parse(req.body.sizes || "[]");

    const parsedDiscount = Math.min(90, Math.max(0, Number(discount) || 0));

    const product = new productModel({
      name,
      description,
      price,
      category,
      subCategory: subCategory || "",
      bestseller: bestseller === true || bestseller === "true",
      discount: parsedDiscount,
      sizes: sizes,
      image: images
    });
  console.log("RAW sizes value from req.body.sizes:", req.body.sizes);
    console.log("🔎 Final Product Object Before Save:", product);

    await product.save();
    const saved = await productModel.findById(product._id);
  console.log("✅ Saved Product from DB:", saved);
    res.status(201).json({ success: true,product,message:"Product Added Succesfully"});

  } catch (error) {
    console.error("Error adding product:", error);
    res.status(500).json({ success: false, message: "Server error", error });
  }
};




// All product list
const listProduct = async (req, res) => {
    try {
        const products = await productModel.find({});
        res.json({ success: true, data: products });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Error" });
    }
};

// Remove product item
const removeProduct = async (req, res) => {
    try {
        const product = await productModel.findById(req.body.id);
        fs.unlink(`uploads/${product.image}`, () => { });

        await productModel.findByIdAndDelete(req.body.id);
        res.json({ success: true, message: "Product Removed" });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Error" });
    }
};

export { addProduct, listProduct, removeProduct };
