const Event = require('../models/Event');

const getEvents = async (req, res, next) => {
  try {
    const { search = '', category } = req.query;
    const query = {
      title: { $regex: search, $options: 'i' }
    };

    if (category && category !== 'All') query.category = category;

    const events = await Event.find(query).sort({ date: 1 }).populate('createdBy', 'name email');
    res.json({ success: true, events });
  } catch (error) {
    next(error);
  }
};

const getEventById = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id).populate('createdBy', 'name email');
    if (!event) {
      res.status(404);
      return next(new Error('Event not found'));
    }
    res.json({ success: true, event });
  } catch (error) {
    next(error);
  }
};

const createEvent = async (req, res, next) => {
  try {
    const event = await Event.create({ ...req.body, createdBy: req.user._id });
    res.status(201).json({ success: true, event });
  } catch (error) {
    next(error);
  }
};

const updateEvent = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) {
      res.status(404);
      return next(new Error('Event not found'));
    }

    Object.assign(event, req.body);
    const updated = await event.save();
    res.json({ success: true, event: updated });
  } catch (error) {
    next(error);
  }
};

const deleteEvent = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) {
      res.status(404);
      return next(new Error('Event not found'));
    }
    await event.deleteOne();
    res.json({ success: true, message: 'Event deleted' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getEvents,
  getEventById,
  createEvent,
  updateEvent,
  deleteEvent
};
