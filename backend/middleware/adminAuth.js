import userModel from "../models/userModel.js";

const adminAuth = async (req, res, next) => {
    try {
        const user = await userModel.findById(req.body.userId);
        if (user && user.email === process.env.ADMIN_EMAIL) {
            next();
        } else {
            return res.status(403).json({ success: false, message: "Admin access required" });
        }
    } catch (error) {
        console.log(error);
        res.status(500).json({ success: false, message: "Error in admin authentication" });
    }
};

export default adminAuth;
