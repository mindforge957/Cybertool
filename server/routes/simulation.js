const express = require('express');
const {
  createSimulation,
  getSimulations,
  getSimulationByLink,
  getSimulationById,
  toggleSimulation,
  deleteSimulation
} = require('../controllers/simulationController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.post('/create', protect, authorize('admin'), createSimulation);
router.get('/', protect, getSimulations);
router.get('/public/:link', getSimulationByLink); // Public access
router.get('/:id', protect, getSimulationById);
router.put('/:id/toggle', protect, authorize('admin'), toggleSimulation);
router.delete('/:id', protect, authorize('admin'), deleteSimulation);

module.exports = router;
