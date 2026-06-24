const express = require('express');
const router = express.Router();
const {
  getAvailableSlots,
  createAppointment,
  getMyHistory,
} = require('../controllers/appointmentController');
const { protect } = require('../middleware/authMiddleware');

// Enforce JWT authentication on all customer appointment routes
router.use(protect);

// Customer appointment endpoints
router.get('/available-slots', getAvailableSlots);
router.post('/', createAppointment);
router.get('/my-history', getMyHistory);

module.exports = router;
