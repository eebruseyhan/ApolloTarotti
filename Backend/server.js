const express = require('express');
const cors = require('cors');
const path = require('path');
const prisma = require('./Database/db');

// Load environment variables from the parent directory's .env file
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const app = express();
const PORT = process.env.PORT || 5000;

// Configure CORS
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
}));

// Body parsing middleware (preserves raw body buffer for Stripe webhook verification)
app.use(express.json({
  verify: (req, res, buf) => {
    if (req.originalUrl && req.originalUrl.includes('/stripe-webhook')) {
      req.rawBody = buf;
    }
  }
}));
app.use(express.urlencoded({ extended: true }));

// Log requests in development
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// Bind Auth Routes
const authRoutes = require('./routes/authRoutes');
app.use('/api/auth', authRoutes);

// Bind Admin Routes (protected routes)
const adminRoutes = require('./routes/adminRoutes');
app.use('/api/admin', adminRoutes);

// Bind Category Routes (public)
const categoryRoutes = require('./routes/categoryRoutes');
app.use('/api/categories', categoryRoutes);

// Bind Appointment Routes (protected)
const appointmentRoutes = require('./routes/appointmentRoutes');
app.use('/api/appointments', appointmentRoutes);

// Bind Payment Routes (public + protected callback/webhook)
const paymentRoutes = require('./routes/paymentRoutes');
app.use('/api/payments', paymentRoutes);

// Base route for API status check
app.get('/', (req, res) => {
  return res.status(200).json({
    success: true,
    message: 'ApolloTarotti Authentication API is running.',
    timestamp: new Date(),
  });
});

// Global Exception Handler
app.use((err, req, res, next) => {
  console.error('Unhandled Server Error:', err.stack);
  return res.status(500).json({
    success: false,
    message: 'Sunucuda beklenmeyen bir hata oluştu.',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined,
  });
});

// Verify DB Connection and start express server
async function startServer() {
  try {
    console.log('Connecting to database...');
    await prisma.$connect();
    console.log('Successfully connected to the database.');

    app.listen(PORT, () => {
      console.log(`\n=============================================`);
      console.log(`  Server running at http://localhost:${PORT}`);
      console.log(`  Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log(`=============================================\n`);
    });
  } catch (error) {
    console.error('Database connection failed on startup:', error);
    process.exit(1);
  }
}

startServer();
