import orderModel from "../models/orderModel.js";
import userModel from '../models/userModel.js';
import Stripe from "stripe";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

const orderSignature = (items = []) =>
    items
        .map((item) => `${item._id}:${item.size}:${item.quantity}`)
        .sort()
        .join("|");

// A double click can reach this endpoint more than once before the cart is cleared.
const findRecentDuplicate = async (userId, items) => {
    const recentOrders = await orderModel.find({ userId }).sort({ _id: -1 }).limit(5);
    const signature = orderSignature(items);
    const now = Date.now();

    return recentOrders.find((order) => {
        const createdAt = order._id.getTimestamp().getTime();
        return now - createdAt < 15000 && orderSignature(order.items) === signature;
    });
};

// Placing User Order for COD (Cash on Delivery)
const placeOrder = async (req, res) => {
    try {
        const duplicate = await findRecentDuplicate(req.body.userId, req.body.items);
        if (duplicate) {
            return res.json({ success: true, message: "Order placed successfully", orderId: duplicate._id, order: duplicate });
        }

        const newOrder = new orderModel({
            userId: req.body.userId,
            items: req.body.items,
            amount: req.body.amount,
            address: req.body.address,
            payment: false, // COD orders are not paid initially
            status: "Order Placed",
            paymentMethod: req.body.paymentMethod
        });
        await newOrder.save();
        await userModel.findByIdAndUpdate(req.body.userId, { cartData: {} });

        res.json({ success: true, message: "Order placed successfully", orderId: newOrder._id, order: newOrder });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Error placing order" });
    }
};


// Placing User Order for Stripe Payment
const placeOrderStripe = async (req, res) => {
    // Use the storefront that started checkout. A fixed port can be the admin app.
    const frontend_url = req.headers.origin || "http://localhost:5173";

    try {
        const duplicate = await findRecentDuplicate(req.body.userId, req.body.items);
        if (duplicate) {
            return res.json({ success: false, message: "This order was just placed. Check My Orders." });
        }

        const newOrder = new orderModel({
            userId: req.body.userId,
            items: req.body.items,
            amount: req.body.amount,
            address: req.body.address,
            status: "Order Placed",
            paymentMethod: req.body.paymentMethod
        });

        await newOrder.save();

        await userModel.findByIdAndUpdate(
            req.body.userId,
            { cartData: {} }
        );

        console.log("Received Items:", req.body.items);

req.body.items.forEach((item) => {
    console.log({
        name: item.name,
        price: item.price,
        quantity: item.quantity,
        stripeAmount: Math.round(item.price * 100)
    });
});
        const line_items = req.body.items.map((item) => ({
            price_data: {
                currency: "inr",
                product_data: {
                    name: item.name,
                },
                unit_amount: Math.round(item.price * 100),
            },
            quantity: item.quantity,
        }));

        // Delivery Charges: ₹400
        line_items.push({
            price_data: {
                currency: "inr",
                product_data: {
                    name: "Delivery Charges",
                },
                unit_amount: 40000,
            },
            quantity: 1,
        });

const session = await stripe.checkout.sessions.create({
    line_items: line_items,
    mode: "payment",

    metadata: {
        orderId: newOrder._id.toString()
    },

    success_url: `${frontend_url}/verify?success=true&orderId=${newOrder._id}&session_id={CHECKOUT_SESSION_ID}`,

    cancel_url: `${frontend_url}/verify?success=false&orderId=${newOrder._id}`,
});
        res.json({
            success: true,
            session_url: session.url
        });

    } catch (error) {
        console.log("Stripe Payment Error:", error);

        res.json({
            success: false,
            message: error.message
        });
    }
};


const verifyOrder = async (req, res) => {
    const { orderId, sessionId } = req.body;

    try {
        if (!orderId || !sessionId) {
            return res.json({
                success: false,
                message: "Order ID or Session ID is missing"
            });
        }

        const session = await stripe.checkout.sessions.retrieve(sessionId);

        if (
            session.metadata?.orderId !== orderId ||
            session.payment_status !== "paid"
        ) {
            return res.json({
                success: false,
                message: "Payment not completed"
            });
        }

        const order = await orderModel.findByIdAndUpdate(
            orderId,
            { payment: true },
            { new: true }
        );

        if (!order) {
            return res.json({
                success: false,
                message: "Order not found"
            });
        }

        // Clear cart only after successful payment
        await userModel.findByIdAndUpdate(
            order.userId,
            { cartData: {} }
        );

        return res.json({
            success: true,
            message: "Payment Successful"
        });

    } catch (error) {
        console.log("Payment Verification Error:", error);

        return res.json({
            success: false,
            message: "Payment verification failed"
        });
    }
};

// User Orders for Frontend
const userOrders = async (req, res) => {
    try {
        const orders = await orderModel.find({ userId: req.body.userId }).sort({ _id: -1 });
        const uniqueOrders = [];
        for (const order of orders) {
            const createdAt = order._id.getTimestamp().getTime();
            const signature = orderSignature(order.items);
            const alreadyShown = uniqueOrders.some((existing) => {
                const existingTime = existing._id.getTimestamp().getTime();
                return orderSignature(existing.items) === signature && Math.abs(existingTime - createdAt) < 15000;
            });
            if (!alreadyShown) {
                uniqueOrders.push(order);
            }
        }
        res.json({ success: true, orders: uniqueOrders });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Error" });
    }
};

// Listing Orders for Admin Panel
const listOrders = async (req, res) => {
    try {
        const orders = await orderModel.find({});
        res.json({ success: true, data: orders });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Error" });
    }
};

// API for Updating Order Status
const updateStatus = async (req, res) => {
    try {
        const{orderId,status}=req.body
        await orderModel.findByIdAndUpdate(orderId, {status});
        res.json({ success: true, message: "Status Updated" });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Error" });
    }
};



export { listOrders, placeOrder, placeOrderStripe, updateStatus, userOrders, verifyOrder };
