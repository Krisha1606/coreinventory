const express = require('express');
const router = express.Router();
const warehouseController = require('../controllers/warehouseController');
const { authenticateToken, requireRole } = require('../middleware/auth');

router.use(authenticateToken);

router.get('/', warehouseController.getAllWarehouses);
router.post('/', requireRole(['manager']), warehouseController.createWarehouse);
router.put('/:id', requireRole(['manager']), warehouseController.updateWarehouse);
router.delete('/:id', requireRole(['manager']), warehouseController.deleteWarehouse);

module.exports = router;
