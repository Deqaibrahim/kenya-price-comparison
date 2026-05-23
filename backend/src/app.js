const express = require('express');
const cors = require('cors');
require('dotenv').config();
const productRoutes = require('./routes/products');
const { startScheduler } = require('./scheduler/scrapeJob');

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/products', productRoutes);

app.get('/', (req, res) => res.json({ message: 'Price Comparison API running' }));

startScheduler();

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));