const express = require('express');
const {
  getDashboardStats,
  getAttendees,
  exportAttendeesCsv,
  getAnalytics,
  getRecommendations
} = require('../controllers/adminController');
const { protect, authorize } = require('../middlewares/authMiddleware');

const router = express.Router();

router.get('/stats', protect, authorize('admin'), getDashboardStats);
router.get('/attendees', protect, authorize('admin'), getAttendees);
router.get('/attendees/export.csv', protect, authorize('admin'), exportAttendeesCsv);
router.get('/analytics', protect, authorize('admin'), getAnalytics);
router.get('/recommendations', protect, getRecommendations);

module.exports = router;
