import userModel from "../models/userModel.js";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import validator from "validator";

const sanitizeAddress = (addr = {}) => ({
    street: String(addr?.street || "").trim(),
    city: String(addr?.city || "").trim(),
    state: String(addr?.state || "").trim(),
    zipcode: String(addr?.zipcode || "").trim(),
    country: String(addr?.country || "India").trim() || "India",
});

const serializeUser = (user) => ({
    _id: user._id,
    name: user.name,
    email: user.email,
    phone: user.phone || "",
    address: sanitizeAddress(user.address),
});

const createToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET);
};

// Login user
const loginUser = async (req, res) => {
    const { email, password } = req.body;
    try {
        const user = await userModel.findOne({ email });

        if (!user) {
            return res.json({ success: false, message: "User Doesn't exist" });
        }

        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return res.json({ success: false, message: "Invalid credentials" });
        }

        const token = createToken(user._id);
        res.json({
            success: true,
            token,
            user: serializeUser(user),
        });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Error" });
    }
};

// Register user
const registerUser = async (req, res) => {
    const { name, password, email, phone, address } = req.body;
    try {
        const exists = await userModel.findOne({ email });
        if (exists) {
            return res.json({ success: false, message: "User already exists" });
        }

        if (!validator.isEmail(email)) {
            return res.json({ success: false, message: "Please enter a valid email" });
        }

        if (!password || password.length < 8) {
            return res.json({ success: false, message: "Please enter a strong password (min 8 characters)" });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const newUser = new userModel({
            name: name,
            email: email,
            password: hashedPassword,
            phone: String(phone || "").trim(),
            address: sanitizeAddress(address),
        });

        const user = await newUser.save();
        const token = createToken(user._id);
        res.json({
            success: true,
            token,
            user: serializeUser(user),
        });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Error" });
    }
};

// Admin Login
const adminLogin = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (email === process.env.ADMIN_EMAIL && password === process.env.ADMIN_PASSWORD) {
            let admin = await userModel.findOne({ email });

            if (!admin) {
                const salt = await bcrypt.genSalt(10);
                const hashedPassword = await bcrypt.hash(password, salt);
                admin = new userModel({ email, name: "Admin", password: hashedPassword });
                await admin.save();
            }

            const token = createToken(admin._id);
            res.status(200).json({ success: true, message: "Admin logged in", token });
        } else {
            res.status(401).json({ success: false, message: "Invalid admin credentials" });
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: "Admin login failed" });
    }
};

const getUserProfile = async (req, res) => {
    try {
        const user = await userModel.findById(req.body.userId).select("name email phone address");
        if (!user) {
            return res.json({ success: false, message: "User not found" });
        }
        res.json({
            success: true,
            user: serializeUser(user),
        });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Error" });
    }
};

const updateUserProfile = async (req, res) => {
    try {
        const { userId, name, phone, address } = req.body;
        if (!userId) {
            return res.status(401).json({ success: false, message: "Not authorized. Please login again." });
        }

        const updates = {};
        if (typeof name === "string" && name.trim()) {
            updates.name = name.trim();
        }
        if (phone !== undefined) {
            updates.phone = String(phone || "").trim();
        }
        if (address && typeof address === "object") {
            updates.address = sanitizeAddress(address);
        }

        const user = await userModel
            .findByIdAndUpdate(
                userId,
                { $set: updates },
                { new: true, runValidators: false }
            )
            .select("name email phone address");

        if (!user) {
            return res.status(404).json({ success: false, message: "User not found" });
        }

        res.json({
            success: true,
            message: "Profile updated successfully",
            user: serializeUser(user),
        });
    } catch (error) {
        console.log("Update profile error:", error);
        res.status(500).json({ success: false, message: error.message || "Failed to update profile" });
    }
};

export { loginUser, registerUser, adminLogin, getUserProfile, updateUserProfile };
