import express from 'express';
import multer from 'multer';
import authMiddleware from '../middleware/Auth.js';
import { addReview, getReviews } from '../controllers/reviewController.js';

const reviewRouter = express.Router();

const storage = multer.diskStorage({
    destination: "uploads",
    filename: (req, file, cb) => {
        const safeName = file.originalname.replace(/[^a-zA-Z0-9._-]/g, "_");
        return cb(null, `review_${Date.now()}_${safeName}`);
    }
});

const upload = multer({
    storage,
    limits: { fileSize: 5 * 1024 * 1024, files: 4 },
});

reviewRouter.get('/:productId', getReviews);
// multer runs first so multipart fields populate req.body before authMiddleware attaches req.body.userId
reviewRouter.post('/add', upload.array('photos', 4), authMiddleware, addReview);

export default reviewRouter;
