const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const cookieParser = require('cookie-parser');
const connectDB = require('./config/db');

// Connect Database
connectDB();

const app = express();

// Middleware
app.use(helmet());
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());

// Define Routes
app.get('/api/health', (req, res) => res.status(200).json({ status: 'ok', msg: 'SecureLab Pro API is running' }));
app.use('/api/auth', require('./routes/auth'));
app.use('/api/org', require('./routes/organization'));
app.use('/api/simulation', require('./routes/simulation'));
app.use('/api/track', require('./routes/tracking'));
app.use('/api/analytics', require('./routes/analytics'));
app.use('/api/billing', require('./routes/billing'));
app.use('/api/email', require('./routes/email'));
app.use('/api/game', require('./routes/game'));

// Global error handler
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err.stack);
  res.status(500).json({ success: false, error: err.message });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => console.log(`🚀 SecureLab Pro API running on port ${PORT}`));
