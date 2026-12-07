const express = require('express');
const mongoose = require('mongoose');
const router = express.Router();
const Booking = require('../models/Booking');
const Order = require('../models/Order');
const Table = require('../models/Table');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { optionalAuth, protect, authorizeRoles } = require('../middleware/authMiddleware');

function isPastDateTime(dateStr, timeSlotStr) {
  const startTime = timeSlotStr.split('-')[0].trim(); // VD: "19:00"
  const bookingDateTime = new Date(`${dateStr}T${startTime}:00+07:00`);
  return bookingDateTime.getTime() <= Date.now();
}

// GET /api/bookings/admin
router.get(
  '/admin',
  protect,
  authorizeRoles('admin', 'staff'),
  asyncHandler(async (req, res) => {
    const bookings = await Booking.find({
      status: { $in: ['pending', 'confirmed'] },
    })
      .populate('tableId', 'tableNumber capacity area')
      .sort({ date: 1, timeSlot: 1, createdAt: 1 });

    res.status(200).json({ success: true, data: bookings });
  })
);

// POST /api/bookings
router.post(
  '/',
  optionalAuth,
  asyncHandler(async (req, res) => {
    const { tableId, customerName, customerPhone, date, timeSlot, guestCount, note } = req.body;

    if (!tableId || !customerName || !customerPhone || !date || !timeSlot || !guestCount) {
      throw new AppError('Vui lòng điền đầy đủ thông tin đặt bàn.', 400);
    }

    // Chặn đặt thời gian trong quá khứ
    if (isPastDateTime(date, timeSlot)) {
      throw new AppError('Không thể đặt bàn cho khung giờ đã qua. Vui lòng chọn thời gian hợp lệ!', 400);
    }

    // Kiểm tra bàn và sức chứa
    const table = await Table.findById(tableId);
    if (!table) {
      throw new AppError('Bàn không tồn tại.', 404);
    }
    if (Number(guestCount) > table.capacity) {
      throw new AppError(`${table.tableNumber} chỉ phục vụ tối đa ${table.capacity} khách.`, 400);
    }

    // Kiểm tra trùng giờ
    const existingBooking = await Booking.findOne({
      tableId,
      date,
      timeSlot,
      status: { $in: ['pending', 'confirmed'] },
    });

    if (existingBooking) {
      throw new AppError(
        `Rất tiếc, ${table.tableNumber} đã có khách đặt vào khung giờ ${timeSlot} ngày ${date}. Vui lòng chọn bàn khác!`,
        409
      );
    }

    const userId = req.user ? req.user.id || req.user._id : null;
    const bookingCode = `#BK-${Math.floor(100 + Math.random() * 900)}`;

    const newBooking = await Booking.create({
      bookingCode,
      userId,
      tableId,
      customerName,
      customerPhone,
      date,
      timeSlot,
      guestCount: Number(guestCount),
      note: note || '',
      status: 'confirmed',
    });

    const populated = await Booking.findById(newBooking._id).populate('tableId', 'tableNumber capacity area');
    res.status(201).json({ success: true, message: 'Đặt bàn thành công!', data: populated });
  })
);

// GET /api/bookings/my
router.get(
  '/my',
  protect,
  asyncHandler(async (req, res) => {
    const userId = req.user ? req.user.id || req.user._id : null;
    const filter = userId ? { userId } : {};
    const bookings = await Booking.find(filter)
      .populate('tableId', 'tableNumber capacity area')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, data: bookings });
  })
);

// PATCH /api/bookings/admin/:id/cancel
router.patch(
  '/admin/:id/cancel',
  protect,
  authorizeRoles('admin', 'staff'),
  asyncHandler(async (req, res) => {
    const session = await mongoose.startSession();
    let booking;
    let cancelledOrders = 0;
    try {
      await session.withTransaction(async () => {
        booking = await Booking.findById(req.params.id).session(session);
        if (!booking) {
          throw new AppError('Không tìm thấy lịch đặt bàn.', 404);
        }

        if (!['pending', 'confirmed'].includes(booking.status)) {
          throw new AppError('Lịch đặt bàn này không còn hoạt động.', 400);
        }

        booking.status = 'cancelled';
        await booking.save({ session });
        const result = await Order.updateMany(
          { bookingId: booking._id, status: 'pending' },
          { $set: { status: 'cancelled' } },
          { session }
        );
        cancelledOrders = result.modifiedCount;
      });
    } catch (txError) {
      const transactionUnavailable =
        txError.code === 20 ||
        (txError.message && txError.message.includes('Transaction numbers are only allowed'));
      if (!transactionUnavailable) {
        throw txError;
      }

      booking = await Booking.findById(req.params.id);
      if (!booking) {
        throw new AppError('Không tìm thấy lịch đặt bàn.', 404);
      }
      if (!['pending', 'confirmed'].includes(booking.status)) {
        throw new AppError('Lịch đặt bàn này không còn hoạt động.', 400);
      }

      const previousStatus = booking.status;
      booking.status = 'cancelled';
      await booking.save();
      try {
        const result = await Order.updateMany(
          { bookingId: booking._id, status: 'pending' },
          { $set: { status: 'cancelled' } }
        );
        cancelledOrders = result.modifiedCount;
      } catch (fallbackError) {
        booking.status = previousStatus;
        await booking.save();
        throw fallbackError;
      }
    } finally {
      session.endSession();
    }

    res.status(200).json({
      success: true,
      message: 'Đã hủy lịch vì khách không đến.',
      data: { booking, cancelledOrders },
    });
  })
);

// PATCH /api/bookings/:id/cancel
router.patch(
  '/:id/cancel',
  optionalAuth,
  asyncHandler(async (req, res) => {
    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      throw new AppError('Không tìm thấy lịch đặt bàn.', 404);
    }

    const currentUserId = req.user ? String(req.user.id || req.user._id) : null;
    const isStaffOrAdmin = req.user && ['admin', 'staff'].includes(req.user.role);
    if (booking.userId && currentUserId && String(booking.userId) !== currentUserId && !isStaffOrAdmin) {
      throw new AppError('Bạn không có quyền hủy lịch đặt bàn của người khác!', 403);
    }

    if (['completed', 'cancelled'].includes(booking.status)) {
      throw new AppError('Không thể hủy lịch đặt bàn này.', 400);
    }

    booking.status = 'cancelled';
    await booking.save();
    res.status(200).json({ success: true, message: 'Đã hủy đặt bàn thành công.', data: booking });
  })
);

module.exports = router;