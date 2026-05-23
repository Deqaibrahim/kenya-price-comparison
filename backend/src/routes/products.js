const express = require('express');
const router = express.Router();
const { searchProducts, getProduct, fetchCategories, fetchPriceHistory } = require('../controllers/productController');

router.get('/search', searchProducts);
router.get('/categories', fetchCategories);
router.get('/:id/history', fetchPriceHistory);
router.get('/:id', getProduct);

module.exports = router;