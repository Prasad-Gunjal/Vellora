import express from 'express';
import cors from 'cors';

import { connectDB } from './config/db.js';
import productRouter from './routes/productRoute.js';
import userRouter from './routes/userRoute.js';
import cartRouter from './routes/cartRoute.js';
import orderRouter from './routes/orderRoute.js';
import reviewRouter from './routes/reviewRoute.js';
import dotenv from 'dotenv';
dotenv.config();

// App config
const app = express();
const port = process.env.PORT || 5000;

// Middleware
app.use(express.json());
app.use(cors());

// DB connection - FIXED: Make it async and handle errors
const startServer = async () => {
    try {
        await connectDB();
        
        // API endpoints
        app.use('/api/product', productRouter);
        app.use('/api/user', userRouter);
        app.use('/api/cart', cartRouter);
        app.use('/api/order', orderRouter);
        app.use('/api/review', reviewRouter);
        app.use('/images', express.static('uploads'));

        app.get('/', (req, res) => {
            res.send('API Working');
        });

        app.listen(port, () => {
            console.log(`Server started on http://localhost:${port}`);
        });
    } catch (error) {
        console.error('Failed to start server:', error);
        process.exit(1);
    }
};
app.use(cors({
    origin: [
        "vellora-ecommerce-admin-panel.netlify.app",
        "vellora-ecommerce-admin-panel.netlify.app"
    ],
    credentials: true
}));

startServer();  