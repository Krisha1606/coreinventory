const express = require('express');
const router = express.Router();
const adjustmentController = require('../controllers/adjustmentController');
const { authenticateToken, requireRole } = require('../middleware/auth');

router.use(authenticateToken);

router.get('/', adjustmentController.getAllAdjustments);
router.post('/', requireRole(['manager', 'staff']), adjustmentController.createAdjustment);

module.exports = router;
