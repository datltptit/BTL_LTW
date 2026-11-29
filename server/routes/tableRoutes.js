const express = require('express');
const router = express.Router();
const Table = require('../models/Table');
const Booking = require('../models/Booking');
const asyncHandler = require('../utils/asyncHandler');

const DEFAULT_TABLES = [
  { tableNumber: 'Bàn 01', capacity: 2, area: 'Khu vực cửa sổ' },
  { tableNumber: 'Bàn 02', capacity: 4, area: 'Khu vực trung tâm' },
  { tableNumber: 'Bàn 03', capacity: 4, area: 'Khu vực cửa sổ' },
  { tableNumber: 'Bàn 04', capacity: 2, area: 'Khu vực yên tĩnh' },
  { tableNumber: 'Bàn 05', capacity: 6, area: 'Khu vực gia đình' },
  { tableNumber: 'Bàn 06', capacity: 8, area: 'Phòng VIP 1' },
  { tableNumber: 'Bàn 07', capacity: 4, area: 'Khu vực sân vườn' },
  { tableNumber: 'Bàn 08', capacity: 4, area: 'Khu vực trung tâm' },
  { tableNumber: 'Bàn 09', capacity: 10, area: 'Phòng VIP 2' },
];

// GET /api/tables?date=2026-11-29&timeSlot=19:00 - 21:00
router.get(
  '/',
  asyncHandler(async (req, res) => {
    const count = await Table.countDocuments();
    if (count === 0) {
      await Table.insertMany(DEFAULT_TABLES);
    }

    const { date, timeSlot } = req.query;
    const tables = await Table.find({ isActive: true }).sort({ tableNumber: 1 }).lean();

    let bookedTableIds = new Set();
    if (date && timeSlot) {
      const activeBookings = await Booking.find({
        date,
        timeSlot,
        status: { $in: ['pending', 'confirmed'] },
      }).select('tableId');

      bookedTableIds = new Set(activeBookings.map((b) => b.tableId.toString()));
    }

    const result = tables.map((table) => ({
      ...table,
      isBooked: bookedTableIds.has(table._id.toString()),
    }));

    res.status(200).json({ success: true, data: result });
  })
);

module.exports = router;