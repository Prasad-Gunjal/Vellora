import express from 'express';
import { addProduct, listProduct, removeProduct } from '../controllers/productController.js';
import multer from 'multer';

const productRouter = express.Router();

// Image Storage Engine
const storage = multer.diskStorage({
    destination: "uploads",
    filename: (req, file, cb) => {
        return cb(null, `${Date.now()}${file.originalname}`);
    }
});

const upload = multer({ storage: storage });

productRouter.post(
  "/add",
  upload.fields([
    { name: "image1" },
    { name: "image2" },
    { name: "image3" },
    { name: "image4" }
  ]),
  addProduct
);

productRouter.get("/list", listProduct);
productRouter.post("/remove", removeProduct);

export default productRouter;
