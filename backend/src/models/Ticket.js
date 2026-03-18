const mongoose = require('mongoose');

const ticketSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    eventId: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true },
    registrationDetails: {
      fullName: { type: String, required: true, trim: true },
      email: { type: String, required: true, trim: true, lowercase: true },
      phone: { type: String, required: true, trim: true },
      age: { type: Number, required: true, min: 10, max: 120 },
      gender: { type: String, enum: ['male', 'female', 'other'], required: true },
      govIdType: { type: String, enum: ['aadhar', 'passport', 'driving-license', 'other'], required: true },
      govIdNumber: { type: String, required: true, trim: true },
      organization: { type: String, default: '', trim: true },
      emergencyContactName: { type: String, default: '', trim: true },
      emergencyContactPhone: { type: String, default: '', trim: true },
      notes: { type: String, default: '', trim: true }
    },
    qrCode: { type: String, required: true },
    qrData: {
      ticketId: { type: String, required: true },
      userId: { type: String, required: true },
      eventId: { type: String, required: true },
      checkInStatus: { type: String, enum: ['not-checked-in', 'checked-in'], default: 'not-checked-in' },
      attendeeDetails: {
        fullName: { type: String, required: true },
        phone: { type: String, required: true },
        email: { type: String, required: true },
        govIdType: { type: String, required: true },
        govIdNumberLast4: { type: String, required: true }
      },
      registeredEvents: [
        {
          eventId: { type: String, required: true },
          title: { type: String, required: true },
          date: { type: String, required: true }
        }
      ]
    },
    checkInStatus: {
      type: String,
      enum: ['not-checked-in', 'checked-in'],
      default: 'not-checked-in'
    },
    checkedInAt: { type: Date, default: null }
  },
  { timestamps: true }
);

ticketSchema.index({ userId: 1, eventId: 1 }, { unique: true });

module.exports = mongoose.model('Ticket', ticketSchema);
