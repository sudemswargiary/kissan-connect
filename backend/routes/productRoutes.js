const express = require("express");
const router = express.Router();
const upload = require("../middleware/upload");
const { getProducts, getProductById, createProduct, updateProductImage } = require("../controllers/productController");

router.get("/", getProducts);
router.get("/:id", getProductById);
router.post("/", upload.single("image"), createProduct);
router.patch("/:id/image", upload.single("image"), updateProductImage);

module.exports = router;
