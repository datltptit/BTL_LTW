const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema(
  {
    bookingCode: { type: String, unique: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    tableId: { type: mongoose.Schema.Types.ObjectId, ref: 'Table', required: true },
    customerName: { type: String, required: true, trim: true },
    customerPhone: { type: String, required: true, trim: true },
    date: { type: String, required: true },     // YYYY-MM-DD
    timeSlot: { type: String, required: true }, // VD: "19:00 - 21:00"
    guestCount: { type: Number, required: true, min: 1 },
    note: { type: String, default: '' },
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'completed', 'cancelled'],
      default: 'confirmed',
    },
  },
  { timestamps: true }
);

// Chặn tuyệt đối 2 đơn đặt trùng Bàn + Ngày + Khung giờ ở tầng Database
bookingSchema.index(
  { tableId: 1, date: 1, timeSlot: 1 },
  {
    unique: true,
    partialFilterExpression: { status: { $in: ['pending', 'confirmed'] } },
  }
);

module.exports = mongoose.model('Booking', bookingSchema);