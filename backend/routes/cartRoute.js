import express from 'express';
import { addToCart, removeFromCart, updateCart, getCart } from '../controllers/cartController.js';
import authMiddleware from '../middleware/Auth.js';

const cartRouter = express.Router();

cartRouter.post('/add', authMiddleware, addToCart);
cartRouter.post('/update', authMiddleware, updateCart);
cartRouter.post('/remove', authMiddleware, removeFromCart);
cartRouter.post('/get', authMiddleware, getCart);

export default cartRouter;
