const MenuItem = require('../models/MenuItem');

// khách chưa đăng nhập đi cửa này
exports.getAllMenu = async (req, res, next) => {
  try {
    const { category, search } = req.query;
    const filter = {};

    if (category && category !== 'Tất cả') {
      filter.category = category;
    }
    if (search) {
      filter.name = { $regex: search, $options: 'i' };
    }

    const items = await MenuItem.find(filter).sort({ createdAt: -1 });
    res.status(200).json(items);
  } catch (error) {
    next(error);
  }
};

exports.getMenuById = async (req, res, next) => {
  try {
    const item = await MenuItem.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ message: 'Không tìm thấy món ăn' });
    }
    res.status(200).json(item);
  } catch (error) {
    next(error);
  }
};

// admin đi cửa này để chỉnh sửa món các thứ
exports.createMenu = async (req, res, next) => {
  try {
    const item = await MenuItem.create(req.body);
    res.status(201).json(item);
  } catch (error) {
    next(error);
  }
};

exports.updateMenu = async (req, res, next) => {
  try {
    const item = await MenuItem.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!item) {
      return res.status(404).json({ message: 'Không tìm thấy món ăn' });
    }
    res.status(200).json(item);
  } catch (error) {
    next(error);
  }
};

exports.deleteMenu = async (req, res, next) => {
  try {
    const item = await MenuItem.findByIdAndDelete(req.params.id);
    if (!item) {
      return res.status(404).json({ message: 'Không tìm thấy món ăn' });
    }
    res.status(200).json({ message: 'Đã xóa món ăn thành công' });
  } catch (error) {
    next(error);
  }
};