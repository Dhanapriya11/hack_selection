const mongoose = require('mongoose');
const Ticket = require('../models/Ticket');
const Event = require('../models/Event');
const generateTicketQr = require('../utils/generateTicketQr');
const { verifyCheckInToken } = require('../utils/checkInToken');

const purchaseTicket = async (req, res, next) => {
  try {
    const { eventId, registrationDetails } = req.body;

    if (!registrationDetails) {
      return res.status(400).json({ success: false, message: 'Registration details are required' });
    }

    const requiredFields = ['fullName', 'phone', 'age', 'gender', 'govIdType', 'govIdNumber'];
    const missingField = requiredFields.find((field) => !registrationDetails[field]);
    if (missingField) {
      return res.status(400).json({ success: false, message: `${missingField} is required` });
    }

    const event = await Event.findById(eventId);
    if (!event) {
      res.status(404);
      return next(new Error('Event not found'));
    }

    const exists = await Ticket.findOne({ userId: req.user._id, eventId });
    if (exists) {
      res.status(400);
      return next(new Error('Ticket already exists for this event'));
    }

    // Create ticket id first so QR payload can include ticketId as required.
    const ticketId = new mongoose.Types.ObjectId();

    const attendeeDetails = {
      fullName: registrationDetails.fullName,
      phone: registrationDetails.phone,
      email: registrationDetails.email || req.user.email,
      govIdType: registrationDetails.govIdType,
      govIdNumberLast4: registrationDetails.govIdNumber.slice(-4)
    };

    const previousTickets = await Ticket.find({ userId: req.user._id })
      .populate('eventId', 'title date')
      .select('eventId')
      .lean();

    const registeredEvents = previousTickets
      .filter((ticket) => ticket.eventId)
      .map((ticket) => ({
        eventId: ticket.eventId._id.toString(),
        title: ticket.eventId.title,
        date: new Date(ticket.eventId.date).toISOString()
      }));

    registeredEvents.push({
      eventId: event._id.toString(),
      title: event.title,
      date: new Date(event.date).toISOString()
    });

    // Generate QR image URL + strict payload object.
    const { qrPayloadObject, qrCodeImageUrl } = await generateTicketQr({
      ticketId: ticketId.toString(),
      userId: req.user._id.toString(),
      eventId: event._id.toString(),
      attendeeDetails,
      registeredEvents
    });

    const ticket = await Ticket.create({
      _id: ticketId,
      userId: req.user._id,
      eventId,
      registrationDetails: {
        ...registrationDetails,
        email: registrationDetails.email || req.user.email
      },
      qrCode: qrCodeImageUrl,
      qrData: qrPayloadObject,
      checkInStatus: 'not-checked-in'
    });

    await Event.findByIdAndUpdate(eventId, { $inc: { attendeesCount: 1 } });

    const populatedTicket = await Ticket.findById(ticket._id)
      .populate('eventId', 'title date location imageUrl')
      .populate('userId', 'name email');

    res.status(201).json({ success: true, ticket: populatedTicket });
  } catch (error) {
    next(error);
  }
};

const getMyTickets = async (req, res, next) => {
  try {
    const tickets = await Ticket.find({ userId: req.user._id })
      .populate('eventId', 'title date location imageUrl category')
      .sort({ createdAt: -1 });

    res.json({ success: true, tickets });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /check-in
 * Accepts ticketId and performs one-time check-in validation.
 */
const checkInTicket = async (req, res, next) => {
  try {
    const { ticketId } = req.body;

    // Basic validation for ticketId format.
    if (!ticketId || !mongoose.Types.ObjectId.isValid(ticketId)) {
      return res.status(400).json({ success: false, message: 'Invalid ticketId' });
    }

    // One-time check-in: update only if not checked in yet.
    const updatedTicket = await Ticket.findOneAndUpdate(
      { _id: ticketId, checkInStatus: 'not-checked-in' },
      {
        $set: {
          checkInStatus: 'checked-in',
          'qrData.checkInStatus': 'checked-in',
          checkedInAt: new Date()
        }
      },
      { new: true }
    )
      .populate('eventId', 'title date location imageUrl')
      .populate('userId', 'name email');

    if (updatedTicket) {
      return res.json({
        success: true,
        message: 'Entry Allowed',
        ticket: updatedTicket
      });
    }

    const existingTicket = await Ticket.findById(ticketId)
      .populate('eventId', 'title date location imageUrl')
      .populate('userId', 'name email');

    if (!existingTicket) {
      return res.status(404).json({ success: false, message: 'Invalid Ticket' });
    }

    return res.status(200).json({
      success: false,
      message: 'Already Used',
      ticket: existingTicket
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /public/:ticketId/status?t=...
 * Lightweight status endpoint for QR-opened check-in page.
 */
const getPublicTicketStatus = async (req, res, next) => {
  try {
    const { ticketId } = req.params;
    const token = req.query.t || req.query.token;

    if (!ticketId || !mongoose.Types.ObjectId.isValid(ticketId)) {
      return res.status(400).json({ success: false, message: 'Invalid ticketId' });
    }
    if (!verifyCheckInToken(ticketId, token)) {
      return res.status(401).json({ success: false, message: 'Invalid token' });
    }

    const ticket = await Ticket.findById(ticketId)
      .populate('eventId', 'title date location imageUrl')
      .select('checkInStatus qrData eventId createdAt');

    if (!ticket) {
      return res.status(404).json({ success: false, message: 'Invalid Ticket' });
    }

    // Do not allow check-in after event date.
    if (ticket.eventId?.date && new Date() > new Date(ticket.eventId.date)) {
      return res.status(400).json({ success: false, message: 'Event has already ended' });
    }

    return res.json({
      success: true,
      ticket: {
        _id: ticket._id,
        checkInStatus: ticket.checkInStatus,
        attendeeDetails: ticket.qrData?.attendeeDetails,
        event: ticket.eventId
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /public/:ticketId/check-in  { token }
 * One-time check-in without admin auth (secured by token in QR URL).
 */
const publicCheckInTicket = async (req, res, next) => {
  try {
    const { ticketId } = req.params;
    const token = req.body?.token || req.body?.t || req.query?.t;

    if (!ticketId || !mongoose.Types.ObjectId.isValid(ticketId)) {
      return res.status(400).json({ success: false, message: 'Invalid ticketId' });
    }
    if (!verifyCheckInToken(ticketId, token)) {
      return res.status(401).json({ success: false, message: 'Invalid token' });
    }

    const ticket = await Ticket.findById(ticketId).populate('eventId', 'title date');
    if (!ticket) {
      return res.status(404).json({ success: false, message: 'Invalid Ticket' });
    }
    if (ticket.eventId?.date && new Date() > new Date(ticket.eventId.date)) {
      return res.status(400).json({ success: false, message: 'Event has already ended' });
    }

    const updatedTicket = await Ticket.findOneAndUpdate(
      { _id: ticketId, checkInStatus: 'not-checked-in' },
      {
        $set: {
          checkInStatus: 'checked-in',
          'qrData.checkInStatus': 'checked-in',
          checkedInAt: new Date()
        }
      },
      { new: true }
    )
      .populate('eventId', 'title date location imageUrl')
      .populate('userId', 'name email');

    if (updatedTicket) {
      return res.json({
        success: true,
        message: 'Entry Allowed',
        ticket: updatedTicket
      });
    }

    const existingTicket = await Ticket.findById(ticketId)
      .populate('eventId', 'title date location imageUrl')
      .populate('userId', 'name email');

    if (!existingTicket) {
      return res.status(404).json({ success: false, message: 'Invalid Ticket' });
    }

    return res.status(200).json({
      success: false,
      message: 'Already Used',
      ticket: existingTicket
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /offline/check-ins
 * Body: { entries: [{ ticketId, scannedAt }] }
 * Applies check-ins for not-yet-checked tickets. Ignores invalid/duplicate ones.
 */
const syncOfflineCheckIns = async (req, res, next) => {
  try {
    const entries = Array.isArray(req.body?.entries) ? req.body.entries : [];
    if (!entries.length) {
      return res.status(400).json({ success: false, message: 'No check-ins to sync' });
    }

    const now = new Date();
    const results = [];

    // Process sequentially to keep it simple and safe.
    // Each entry: mark ticket as checked-in if not already and event not ended.
    // scannedAt is stored only if earlier than now.
    // This endpoint is admin-only (see routes).
    /* eslint-disable no-restricted-syntax */
    for (const entry of entries) {
      const ticketId = entry.ticketId;
      if (!ticketId || !mongoose.Types.ObjectId.isValid(ticketId)) {
        results.push({ ticketId, status: 'invalid-id' });
        // eslint-disable-next-line no-continue
        continue;
      }

      const ticket = await Ticket.findById(ticketId).populate('eventId', 'date');
      if (!ticket) {
        results.push({ ticketId, status: 'not-found' });
        // eslint-disable-next-line no-continue
        continue;
      }

      if (ticket.eventId?.date && now > new Date(ticket.eventId.date)) {
        results.push({ ticketId, status: 'event-ended' });
        // eslint-disable-next-line no-continue
        continue;
      }

      if (ticket.checkInStatus === 'checked-in') {
        results.push({ ticketId, status: 'already-checked-in' });
        // eslint-disable-next-line no-continue
        continue;
      }

      const scannedAt = entry.scannedAt ? new Date(entry.scannedAt) : now;
      const effectiveCheckedInAt = scannedAt > now ? now : scannedAt;

      await Ticket.updateOne(
        { _id: ticketId, checkInStatus: 'not-checked-in' },
        {
          $set: {
            checkInStatus: 'checked-in',
            'qrData.checkInStatus': 'checked-in',
            checkedInAt: effectiveCheckedInAt
          }
        }
      );

      results.push({ ticketId, status: 'checked-in' });
    }
    /* eslint-enable no-restricted-syntax */

    return res.json({ success: true, results });
  } catch (error) {
    next(error);
  }
};

/**
 * Backward-compatible endpoint for older frontend that sends raw qrPayload.
 */
const verifyTicket = async (req, res, next) => {
  try {
    const { qrPayload } = req.body;

    let parsed;
    try {
      parsed = JSON.parse(qrPayload);
    } catch {
      res.status(400);
      return next(new Error('Invalid QR payload'));
    }

    req.body.ticketId = parsed.ticketId;
    return checkInTicket(req, res, next);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  purchaseTicket,
  getMyTickets,
  verifyTicket,
  checkInTicket,
  getPublicTicketStatus,
  publicCheckInTicket,
  syncOfflineCheckIns
};
