const express = require('express');
const router = express.Router();
const {
  getAllUsers,
  getAllAppointments,
  updateAppointmentStatus,
  getAllPayments,
  getStats,
  createCategory,
  updateCategory,
  deleteCategory,
  getAppointmentById,
  replyAppointment,
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/authMiddleware');

// Global middleware for all admin endpoints:
// Requires authenticated request AND user role to be "admin"
router.use(protect);
router.use(authorize('admin'));

// Stats dashboard endpoint
router.get('/stats', getStats);

// User management endpoint
router.get('/users', getAllUsers);

// Appointment management endpoints
router.get('/appointments', getAllAppointments);
router.get('/appointments/:id', getAppointmentById);
router.put('/appointments/:id/reply', replyAppointment);
router.put('/appointments/:id', updateAppointmentStatus);

// Payment transaction listing
router.get('/payments', getAllPayments);

// Category management (Admin only)
router.post('/categories', createCategory);
router.put('/categories/:id', updateCategory);
router.delete('/categories/:id', deleteCategory);

module.exports = router;
