require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');

const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const eventRoutes = require('./routes/eventRoutes');
const ticketRoutes = require('./routes/ticketRoutes');
const adminRoutes = require('./routes/adminRoutes');
const { protect, authorize } = require('./middlewares/authMiddleware');
const { checkInTicket } = require('./controllers/ticketController');
const { checkInLimiter } = require('./middlewares/rateLimit');
const { notFound, errorHandler } = require('./middlewares/errorMiddleware');

const app = express();
connectDB();

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);

      const allowedOrigins = [process.env.CLIENT_URL].filter(Boolean);
      const isLocalhost = /^http:\/\/localhost:\d+$/.test(origin);

      if (allowedOrigins.includes(origin) || isLocalhost) {
        return callback(null, true);
      }

      return callback(new Error('CORS: origin not allowed'));
    }
  })
);
app.use(express.json({ limit: '2mb' }));
app.use(morgan('dev'));

app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'Vyntra API running' });
});

app.use('/api/auth', authRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/tickets', ticketRoutes);
app.use('/api/admin', adminRoutes);

// Alias endpoint to match direct POST /api/check-in requirement.
app.post('/api/check-in', checkInLimiter, protect, authorize('admin'), checkInTicket);

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
