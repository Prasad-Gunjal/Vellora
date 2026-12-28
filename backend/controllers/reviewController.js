import reviewModel from "../models/reviewModel.js";
import userModel from "../models/userModel.js";
import orderModel from "../models/orderModel.js";
import cloudinary from "../config/cloudinary.js";

// Get all customer-submitted reviews for a product
const getReviews = async (req, res) => {
    try {
        const { productId } = req.params;
        const reviews = await reviewModel
            .find({ productId })
            .sort({ createdAt: -1 });
        res.json({ success: true, reviews });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Failed to load reviews" });
    }
};

// Add a review (with optional uploaded photos)
const addReview = async (req, res) => {
    try {
        const { productId, rating, title, comment, userId } = req.body;

        if (!productId || !rating || !comment || !comment.trim()) {
            return res.json({
                success: false,
                message: "Product, rating, and review comment are required.",
            });
        }

        const numericRating = Math.min(5, Math.max(1, Number(rating)));
        if (Number.isNaN(numericRating)) {
            return res.json({ success: false, message: "Invalid rating value." });
        }

        const user = await userModel.findById(userId).select("name");
        if (!user) {
            return res.json({ success: false, message: "Please login to post a review." });
        }

        // Check if this user has ordered the product for Verified Purchase badge
        const userOrders = await orderModel.find({ userId }).select("items");
        const verifiedPurchase = userOrders.some((order) =>
            (order.items || []).some((item) => String(item._id) === String(productId))
        );

        const images = [];
        const files = req.files || [];
        for (const file of files) {
            try {
                const uploaded = await cloudinary.uploader.upload(file.path, {
                    folder: "reviews",
                });
                images.push(uploaded.secure_url);
            } catch (uploadErr) {
                console.warn("Cloudinary review upload failed, falling back to local URL:", uploadErr?.message);
                const localUrl = `${req.protocol}://${req.get("host")}/images/${file.filename}`;
                images.push(localUrl);
            }
        }

        const review = new reviewModel({
            productId,
            userId,
            name: user.name || "Customer",
            rating: numericRating,
            title: String(title || "").trim(),
            comment: String(comment).trim(),
            images,
            verifiedPurchase,
        });

        await review.save();
        res.status(201).json({
            success: true,
            message: "Thank you! Your review has been posted.",
            review,
        });
    } catch (error) {
        console.log("Add review error:", error);
        res.json({ success: false, message: "Failed to post review" });
    }
};

export { getReviews, addReview };
