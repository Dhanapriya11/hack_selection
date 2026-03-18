const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    date: { type: Date, required: true },
    location: { type: String, required: true },
    imageUrl: {
      type: String,
      default:
        'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?q=80&w=1200&auto=format&fit=crop'
    },
    category: { type: String, default: 'General' },
    capacity: { type: Number, default: 500 },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    attendeesCount: { type: Number, default: 0 }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Event', eventSchema);
