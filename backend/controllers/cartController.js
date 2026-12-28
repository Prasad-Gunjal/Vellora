import userModel from "../models/userModel.js";

// Add items to user cart
const addToCart = async (req, res) => {
    const { itemId, size } = req.body;
    try {
        let userData = await userModel.findById(req.body.userId);
        if (!userData) {
            return res.json({ success: false, message: "User not found" });
        }
        
        let cartData = userData.cartData || {};
        if (!cartData[itemId]) {
            cartData[itemId] = {};
        }
        
        if (!cartData[itemId][size]) {
            cartData[itemId][size] = 0;
        }
        
        cartData[itemId][size] += 1;
        await userModel.findByIdAndUpdate(req.body.userId, { cartData });
        res.json({ success: true, message: "Added To Cart" });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Error" });
    }
};

// Remove items from user cart
const removeFromCart = async (req, res) => {
    try {
        let userData = await userModel.findById(req.body.userId);
        if (!userData) {
            return res.json({ success: false, message: "User not found" });
        }
        
        let cartData = userData.cartData || {};
        if (cartData[req.body.itemId] > 0) {
            cartData[req.body.itemId] -= 1;
        }
        await userModel.findByIdAndUpdate(req.body.userId, { cartData });
        res.json({ success: true, message: "Removed From Cart" });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Error" });
    }
};

// Set quantity for one size. 0 removes that size from the cart.
const updateCart = async (req, res) => {
    try {
        const { itemId, size, quantity } = req.body;
        if (!itemId || !size) {
            return res.json({ success: false, message: "Item and size are required" });
        }

        const userData = await userModel.findById(req.body.userId);
        if (!userData) {
            return res.json({ success: false, message: "User not found" });
        }

        const cartData = JSON.parse(JSON.stringify(userData.cartData || {}));
        if (typeof cartData[itemId] !== "object" || cartData[itemId] === null) {
            cartData[itemId] = {};
        }

        const qty = Number(quantity);
        if (!qty || qty < 1) {
            delete cartData[itemId][size];
            if (Object.keys(cartData[itemId]).length === 0) {
                delete cartData[itemId];
            }
        } else {
            cartData[itemId][size] = qty;
        }

        await userModel.findByIdAndUpdate(req.body.userId, { cartData });
        res.json({ success: true, message: "Cart Updated", cartData });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Error" });
    }
};

// Fetch user cart data
const getCart = async (req, res) => {
    try {
        let userData = await userModel.findById(req.body.userId);
        if (!userData) {
            return res.json({ success: false, message: "User not found" });
        }
        
        let cartData = userData.cartData || {};
        res.json({ success: true, cartData });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Error" });
    }
};

export { addToCart, removeFromCart, updateCart, getCart };