const { getAllProducts, getProductById, getCategories, getPriceHistory } = require('../models/product');

const searchProducts = async (req, res) => {
  try {
    const { q = '', category = '' } = req.query;
    const products = await getAllProducts(q, category);
    res.json({ success: true, data: products });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const getProduct = async (req, res) => {
  try {
    const product = await getProductById(req.params.id);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
    res.json({ success: true, data: product });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const fetchCategories = async (req, res) => {
  try {
    const categories = await getCategories();
    res.json({ success: true, data: categories });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const fetchPriceHistory = async (req, res) => {
  try {
    const history = await getPriceHistory(req.params.id);
    res.json({ success: true, data: history });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { searchProducts, getProduct, fetchCategories, fetchPriceHistory };