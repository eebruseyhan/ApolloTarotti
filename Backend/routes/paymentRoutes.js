const express = require('express');
const router = express.Router();
const {
  initializePayment,
  handleIyzicoCallback,
  handleStripeWebhook,
  simulateSuccess,
} = require('../controllers/paymentController');
const { protect } = require('../middleware/authMiddleware');

// Protected route to start/initialize a new payment
router.post('/initialize', protect, initializePayment);

// Public webhook and callback routes (No JWT authentication)
router.post('/iyzico-callback', handleIyzicoCallback);
router.post('/stripe-webhook', handleStripeWebhook);
router.get('/simulate-success', simulateSuccess);

module.exports = router;
