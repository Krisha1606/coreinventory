const express = require('express');
const router = express.Router();
const transferController = require('../controllers/transferController');
const { authenticateToken, requireRole } = require('../middleware/auth');

router.use(authenticateToken);

router.get('/', transferController.getAllTransfers);
router.post('/', requireRole(['manager', 'staff']), transferController.createTransfer);
router.post('/:id/validate', requireRole(['manager', 'staff']), transferController.validateTransfer);

module.exports = router;
