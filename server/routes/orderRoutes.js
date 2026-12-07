const express = require('express');
const mongoose = require('mongoose');
const router = express.Router();
const Order = require('../models/Order');
const OrderDetail = require('../models/OrderDetail');
const MenuItem = require('../models/MenuItem');
const Booking = require('../models/Booking');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { protect } = require('../middleware/authMiddleware');

// POST /api/orders - Lưu Orders & Order_Details với Transaction
router.post(
  '/',
  protect,
  asyncHandler(async (req, res) => {
    const { items, note, tableNumber, customerName, bookingId } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      throw new AppError('Giỏ hàng đang trống!', 400);
    }

    let linkedBooking = null;
    if (bookingId) {
      linkedBooking = await Booking.findOne({
        _id: bookingId,
        userId: req.user._id,
        status: { $in: ['pending', 'confirmed'] },
      }).populate('tableId', 'tableNumber');

      if (!linkedBooking) {
        throw new AppError('Lịch đặt bàn không hợp lệ hoặc không còn hoạt động.', 400);
      }
    }

    // Lấy giá gốc từ DB để tính tổng tiền chính xác
    const menuIds = items.map((item) => item.menuItemId || item._id);
    const dbMenuItems = await MenuItem.find({ _id: { $in: menuIds } });
    const menuMap = new Map(dbMenuItems.map((m) => [m._id.toString(), m]));

    let totalAmount = 0;
    const preparedDetails = [];

    for (const item of items) {
      const id = (item.menuItemId || item._id || '').toString();
      const dbItem = menuMap.get(id);
      const qty = Math.max(1, Number(item.quantity) || 1);

      if (!dbItem) {
        throw new AppError('Món ăn không tồn tại trong thực đơn.', 404);
      }

      const subtotal = dbItem.price * qty;
      totalAmount += subtotal;
      preparedDetails.push({
        menuItemId: dbItem._id,
        name: dbItem.name,
        price: dbItem.price,
        quantity: qty,
        subtotal,
      });
    }

    const userId = req.user ? req.user.id || req.user._id : null;
    const orderCode = `#ORD-2026-${Math.floor(100 + Math.random() * 900)}`;
    const orderTableNumber = linkedBooking?.tableId?.tableNumber || tableNumber || 'Bàn 03';

    const session = await mongoose.startSession();
    try {
      let createdOrder;
      await session.withTransaction(async () => {
        const [order] = await Order.create(
          [
            {
              orderCode,
              userId,
              bookingId: linkedBooking?._id || null,
              tableNumber: orderTableNumber,
              customerName: customerName || (req.user && req.user.name) || 'Khách hàng',
              note: note || '',
              totalAmount,
              status: 'pending',
            },
          ],
          { session }
        );

        const detailDocs = preparedDetails.map((d) => ({ ...d, orderId: order._id }));
        await OrderDetail.insertMany(detailDocs, { session });
        createdOrder = order;
      });

      return res.status(201).json({
        success: true,
        message: 'Đặt món thành công!',
        data: { ...createdOrder.toObject(), items: preparedDetails },
      });
    } catch (txError) {
      // Fallback tự động rollback nếu chạy MongoDB Standalone (Local chưa bật Replica Set)
      if (txError.code === 20 || (txError.message && txError.message.includes('Transaction numbers are only allowed'))) {
        let fallbackOrder = null;
        try {
          fallbackOrder = await Order.create({
            orderCode,
            userId,
            bookingId: linkedBooking?._id || null,
            tableNumber: orderTableNumber,
            customerName: customerName || (req.user && req.user.name) || 'Khách hàng',
            note: note || '',
            totalAmount,
            status: 'pending',
          });
          const detailDocs = preparedDetails.map((d) => ({ ...d, orderId: fallbackOrder._id }));
          await OrderDetail.insertMany(detailDocs);

          return res.status(201).json({
            success: true,
            message: 'Đặt món thành công!',
            data: { ...fallbackOrder.toObject(), items: preparedDetails },
          });
        } catch (fallbackErr) {
          if (fallbackOrder) await Order.findByIdAndDelete(fallbackOrder._id);
          throw fallbackErr;
        }
      }
      throw txError;
    } finally {
      session.endSession();
    }
  })
);

// GET /api/orders/my
router.get(
  '/my',
  protect,
  asyncHandler(async (req, res) => {
    const userId = req.user ? req.user.id || req.user._id : null;
    const filter = userId ? { userId } : {};

    const orders = await Order.find(filter).sort({ createdAt: -1 }).lean();
    const orderIds = orders.map((o) => o._id);
    const details = await OrderDetail.find({ orderId: { $in: orderIds } }).lean();

    const detailMap = {};
    for (const d of details) {
      const key = d.orderId.toString();
      if (!detailMap[key]) detailMap[key] = [];
      detailMap[key].push(d);
    }

    const result = orders.map((o) => ({
      ...o,
      items: detailMap[o._id.toString()] || [],
    }));

    res.status(200).json({ success: true, data: result });
  })
);

// PATCH /api/orders/:id/cancel
router.patch(
  '/:id/cancel',
  protect,
  asyncHandler(async (req, res) => {
    const order = await Order.findById(req.params.id);
    if (!order) {
      throw new AppError('Không tìm thấy đơn hàng.', 404);
    }

    const currentUserId = req.user ? String(req.user.id || req.user._id) : null;
    const isStaffOrAdmin = req.user && ['admin', 'staff'].includes(req.user.role);
    if (order.userId && currentUserId && String(order.userId) !== currentUserId && !isStaffOrAdmin) {
      throw new AppError('Bạn không có quyền hủy đơn hàng của người khác!', 403);
    }

    if (order.status !== 'pending') {
      throw new AppError('Bếp đã tiếp nhận hoặc đang chế biến, không thể hủy đơn này!', 400);
    }

    order.status = 'cancelled';
    await order.save();
    res.status(200).json({ success: true, message: 'Đã hủy đơn hàng thành công.', data: order });
  })
);

module.exports = router;