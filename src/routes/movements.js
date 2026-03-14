const express = require('express');
const router = express.Router();
const movementController = require('../controllers/movementController');
const { authenticateToken } = require('../middleware/auth');

router.use(authenticateToken);

router.get('/', movementController.getAllMovements);

module.exports = router;
