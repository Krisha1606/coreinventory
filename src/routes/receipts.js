const express = require('express');
const router = express.Router();
const receiptController = require('../controllers/receiptController');
const { authenticateToken, requireRole } = require('../middleware/auth');

router.use(authenticateToken);

router.get('/', receiptController.getAllReceipts);
router.get('/:id', receiptController.getReceiptById);
router.post('/', requireRole(['manager', 'staff']), receiptController.createReceipt);
router.post('/:id/validate', requireRole(['manager', 'staff']), receiptController.validateReceipt);

module.exports = router;
