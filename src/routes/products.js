const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const { authenticateToken, requireRole } = require('../middleware/auth');

router.use(authenticateToken); // Protect all product routes

router.get('/', productController.getAllProducts);
router.get('/:id', productController.getProductById);
router.post('/', requireRole(['manager']), productController.createProduct);
router.put('/:id', requireRole(['manager']), productController.updateProduct);
router.delete('/:id', requireRole(['manager']), productController.deleteProduct);

module.exports = router;
