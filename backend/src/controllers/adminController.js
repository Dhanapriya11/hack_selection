const Event = require('../models/Event');
const Ticket = require('../models/Ticket');
const User = require('../models/User');

const getDashboardStats = async (req, res, next) => {
  try {
    const [totalUsers, totalEvents, totalTickets, usedTickets] = await Promise.all([
      User.countDocuments({ role: 'user' }),
      Event.countDocuments(),
      Ticket.countDocuments(),
      Ticket.countDocuments({ checkInStatus: 'checked-in' })
    ]);

    const topEvents = await Event.find().sort({ attendeesCount: -1 }).limit(5).select('title attendeesCount category');

    res.json({
      success: true,
      stats: {
        totalUsers,
        totalEvents,
        totalTickets,
        checkedIn: usedTickets
      },
      topEvents
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /admin/attendees?eventId=&status=
 * Lists tickets with attendee + event + check-in status for organizer view.
 */
const getAttendees = async (req, res, next) => {
  try {
    const { eventId, status } = req.query;

    const filter = {};
    if (eventId) filter.eventId = eventId;
    if (status && ['checked-in', 'not-checked-in'].includes(status)) filter.checkInStatus = status;

    const tickets = await Ticket.find(filter)
      .sort({ createdAt: -1 })
      .populate('eventId', 'title date location')
      .populate('userId', 'name email')
      .select('userId eventId registrationDetails.phone checkInStatus checkedInAt createdAt');

    res.json({ success: true, tickets });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /admin/attendees/export.csv?eventId=&status=
 * Streams attendees as CSV (UTF-8).
 */
const exportAttendeesCsv = async (req, res, next) => {
  try {
    const { eventId, status } = req.query;

    const filter = {};
    if (eventId) filter.eventId = eventId;
    if (status && ['checked-in', 'not-checked-in'].includes(status)) filter.checkInStatus = status;

    const tickets = await Ticket.find(filter)
      .sort({ createdAt: -1 })
      .populate('eventId', 'title date location')
      .populate('userId', 'name email');

    const header = [
      'TicketId',
      'UserName',
      'UserEmail',
      'AttendeeName',
      'Phone',
      'EventTitle',
      'EventDate',
      'Status',
      'CheckedInAt',
      'CreatedAt'
    ];

    const rows = tickets.map((t) => [
      t._id.toString(),
      t.userId?.name || '',
      t.userId?.email || '',
      t.qrData?.attendeeDetails?.fullName || '',
      t.registrationDetails?.phone || '',
      t.eventId?.title || '',
      t.eventId?.date ? new Date(t.eventId.date).toISOString() : '',
      t.checkInStatus,
      t.checkedInAt ? new Date(t.checkedInAt).toISOString() : '',
      t.createdAt ? new Date(t.createdAt).toISOString() : ''
    ]);

    const escape = (val) => {
      const str = String(val ?? '');
      if (/[",\n]/.test(str)) {
        return `"${str.replace(/"/g, '""')}"`;
      }
      return str;
    };

    const csv = [header, ...rows].map((cols) => cols.map(escape).join(',')).join('\n');

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader(
      'Content-Disposition',
      'attachment; filename="attendees-export.csv"'
    );
    return res.send(csv);
  } catch (error) {
    next(error);
  }
};

const getAnalytics = async (req, res, next) => {
  try {
    const now = new Date();

    // Ticket counts by event (sold)
    const ticketsByEvent = await Ticket.aggregate([
      { $group: { _id: '$eventId', tickets: { $sum: 1 } } },
      {
        $lookup: {
          from: 'events',
          localField: '_id',
          foreignField: '_id',
          as: 'event'
        }
      },
      { $unwind: '$event' },
      {
        $project: {
          _id: 0,
          eventId: '$event._id',
          eventTitle: '$event.title',
          category: '$event.category',
          date: '$event.date',
          tickets: 1,
          capacity: '$event.capacity'
        }
      },
      { $sort: { tickets: -1 } }
    ]);

    // Show-up rate per category from past events
    const showUpByCategory = await Ticket.aggregate([
      {
        $lookup: {
          from: 'events',
          localField: 'eventId',
          foreignField: '_id',
          as: 'event'
        }
      },
      { $unwind: '$event' },
      { $match: { 'event.date': { $lt: now } } },
      {
        $group: {
          _id: '$event.category',
          ticketsSold: { $sum: 1 },
          checkedIn: {
            $sum: {
              $cond: [{ $eq: ['$checkInStatus', 'checked-in'] }, 1, 0]
            }
          }
        }
      }
    ]);

    const overall = showUpByCategory.reduce(
      (acc, cur) => {
        acc.ticketsSold += cur.ticketsSold;
        acc.checkedIn += cur.checkedIn;
        return acc;
      },
      { ticketsSold: 0, checkedIn: 0 }
    );

    const overallRate =
      overall.ticketsSold > 0 ? overall.checkedIn / overall.ticketsSold : 0.7;

    const rateByCategory = showUpByCategory.reduce((map, cur) => {
      // eslint-disable-next-line no-param-reassign
      map[cur._id] =
        cur.ticketsSold > 0 ? cur.checkedIn / cur.ticketsSold : overallRate;
      return map;
    }, {});

    const upcomingForecast = ticketsByEvent
      .filter((e) => e.date && new Date(e.date) >= now)
      .map((e) => {
        const rate = rateByCategory[e.category] ?? overallRate;
        const predicted = Math.min(e.capacity || e.tickets, Math.round(e.tickets * rate));
        return {
          eventId: e.eventId,
          eventTitle: e.eventTitle,
          category: e.category,
          date: e.date,
          ticketsSold: e.tickets,
          capacity: e.capacity,
          showUpRate: rate,
          predictedCrowd: predicted
        };
      });

    const byCategory = await Event.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $project: { _id: 0, category: '$_id', count: 1 } },
      { $sort: { count: -1 } }
    ]);

    res.json({ success: true, ticketsByEvent, byCategory, upcomingForecast });
  } catch (error) {
    next(error);
  }
};

const getRecommendations = async (req, res, next) => {
  try {
    const popular = await Event.find().sort({ attendeesCount: -1, date: 1 }).limit(6);
    res.json({ success: true, recommendations: popular });
  } catch (error) {
    next(error);
  }
};

module.exports = { getDashboardStats, getAttendees, exportAttendeesCsv, getAnalytics, getRecommendations };
