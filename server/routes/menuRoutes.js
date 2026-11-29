const express = require('express');
const router = express.Router();
const MenuItem = require('../models/MenuItem');
const asyncHandler = require('../utils/asyncHandler');

// GET /api/menu?category=...&search=...&page=1&limit=6
router.get(
  '/',
  asyncHandler(async (req, res) => {
    const { category, search, page = 1, limit = 12 } = req.query;
    const query = {};

    if (category && category !== 'Tất cả' && category !== 'all') {
      query.category = category;
    }

    if (search && search.trim() !== '') {
      query.name = { $regex: search.trim(), $options: 'i' };
    }

    const pageNum = Math.max(1, parseInt(page, 10));
    const limitNum = Math.max(1, parseInt(limit, 10));
    const skip = (pageNum - 1) * limitNum;

    const [items, total] = await Promise.all([
      MenuItem.find(query).sort({ createdAt: -1 }).skip(skip).limit(limitNum),
      MenuItem.countDocuments(query),
    ]);

    res.status(200).json({
      success: true,
      data: items,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum),
      },
    });
  })
);

module.exports = router;