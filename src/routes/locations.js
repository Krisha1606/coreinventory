const express = require('express');
const router = express.Router();
const locationController = require('../controllers/locationController');
const { authenticateToken, requireRole } = require('../middleware/auth');

router.use(authenticateToken);

router.get('/', locationController.getAllLocations);
router.get('/:id', locationController.getLocationById);
router.post('/', requireRole(['manager']), locationController.createLocation);
router.delete('/:id', requireRole(['manager']), locationController.deleteLocation);

module.exports = router;
