const express = require('express');
const {
  purchaseTicket,
  getMyTickets,
  verifyTicket,
  checkInTicket,
  getPublicTicketStatus,
  publicCheckInTicket,
  syncOfflineCheckIns
} = require('../controllers/ticketController');
const { protect, authorize } = require('../middlewares/authMiddleware');
const { checkInLimiter } = require('../middlewares/rateLimit');

const router = express.Router();

router.post('/purchase', protect, authorize('user'), purchaseTicket);
router.get('/mine', protect, authorize('user'), getMyTickets);
router.post('/check-in', checkInLimiter, protect, authorize('admin'), checkInTicket);
router.post('/verify', checkInLimiter, protect, authorize('admin'), verifyTicket);

// Public endpoints for QR-opened check-in page (secured by token in QR URL).
router.get('/public/:ticketId/status', checkInLimiter, getPublicTicketStatus);
router.post('/public/:ticketId/check-in', checkInLimiter, publicCheckInTicket);

// Offline check-in sync (admin only, but not rate-limited as heavily).
router.post('/offline/check-ins', protect, authorize('admin'), syncOfflineCheckIns);

module.exports = router;
