import express from 'express';
import { loginUser, registerUser, adminLogin, getUserProfile, updateUserProfile } from '../controllers/userController.js';
import authMiddleware from '../middleware/Auth.js';

const userRouter = express.Router();

userRouter.post('/register', registerUser);
userRouter.post('/login', loginUser);
userRouter.post('/admin', adminLogin);
userRouter.post('/profile', authMiddleware, getUserProfile);
userRouter.post('/profile/update', authMiddleware, updateUserProfile);
export default userRouter;
