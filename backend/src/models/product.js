const pool = require('../config/db');

const getAllProducts = async (search = '', category = '') => {
  let query = `
    SELECT p.id, p.name, p.category,
      JSON_ARRAYAGG(JSON_OBJECT(
        'platform', ph.platform,
        'price', ph.price,
        'url', ph.url,
        'scraped_at', ph.scraped_at
      )) AS prices
    FROM products p
    LEFT JOIN price_history ph ON ph.product_id = p.id
    WHERE p.name LIKE ?
  `;

  const params = [`%${search}%`];

  if (category) {
    query += ` AND p.category = ?`;
    params.push(category);
  }

  query += ` GROUP BY p.id`;

  const [rows] = await pool.query(query, params);
  return rows;
};

const getProductById = async (id) => {
  const [rows] = await pool.query(
    `SELECT p.*,
       JSON_ARRAYAGG(JSON_OBJECT(
         'platform', ph.platform,
         'price', ph.price,
         'url', ph.url,
         'scraped_at', ph.scraped_at
       )) AS price_history
     FROM products p
     LEFT JOIN price_history ph ON ph.product_id = p.id
     WHERE p.id = ?
      GROUP BY p.id ORDER BY p.id`,
    [id]
  );
  return rows[0];
};

const getCategories = async () => {
  const [rows] = await pool.query(
    `SELECT DISTINCT category FROM products WHERE category IS NOT NULL ORDER BY category`
  );
  return rows.map(r => r.category);
};

const getPriceHistory = async (productId) => {
  const [rows] = await pool.query(
    `SELECT platform, price, scraped_at 
     FROM price_history 
     WHERE product_id = ?
     ORDER BY scraped_at ASC`,
    [productId]
  );
  return rows;
};

module.exports = { getAllProducts, getProductById, getCategories, getPriceHistory };