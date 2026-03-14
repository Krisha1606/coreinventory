const express = require('express');
const router = express.Router();
const deliveryController = require('../controllers/deliveryController');
const { authenticateToken, requireRole } = require('../middleware/auth');

router.use(authenticateToken);

router.get('/', deliveryController.getAllDeliveries);
router.get('/:id', deliveryController.getDeliveryById);
router.post('/', requireRole(['manager', 'staff']), deliveryController.createDelivery);
router.post('/:id/validate', requireRole(['manager', 'staff']), deliveryController.validateDelivery);

module.exports = router;
