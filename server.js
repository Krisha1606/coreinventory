const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
const authRoutes = require('./src/routes/auth');
const productRoutes = require('./src/routes/products');
const warehouseRoutes = require('./src/routes/warehouses');
const locationRoutes = require('./src/routes/locations');
const dashboardRoutes = require('./src/routes/dashboard');
const receiptRoutes = require('./src/routes/receipts');
const deliveryRoutes = require('./src/routes/deliveries');
const transferRoutes = require('./src/routes/transfers');
const adjustmentRoutes = require('./src/routes/adjustments');
const movementRoutes = require('./src/routes/movements');

app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/warehouses', warehouseRoutes);
app.use('/api/locations', locationRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/receipts', receiptRoutes);
app.use('/api/deliveries', deliveryRoutes);
app.use('/api/transfers', transferRoutes);
app.use('/api/adjustments', adjustmentRoutes);
app.use('/api/movements', movementRoutes);

// Basic healthcheck route
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Inventory Backend is running!' });
});

// Start Server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
