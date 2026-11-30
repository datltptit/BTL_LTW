const jwt = require('jsonwebtoken');
const User = require('../models/User');
const AppError = require('../utils/AppError');

const getSecret = () => process.env.JWT_SECRET || 'ptit_bistro_secret';

// ---------- OPTIONAL AUTH: đọc token nếu có, không bắt buộc ----------
const optionalAuth = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    try {
      const token = authHeader.split(' ')[1];
      const decoded = jwt.verify(token, getSecret());
      req.user = decoded; // gán ngay, không tra cứu DB để nhẹ
    } catch (err) {
      // Bỏ qua token lỗi ở chế độ optional
    }
  }
  next();
};

// ---------- PROTECT: bắt buộc đăng nhập + tra cứu user từ DB ----------
const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return next(new AppError('Bạn cần đăng nhập để thực hiện thao tác này!', 401));
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, getSecret());

    const user = await User.findById(decoded.id).select('-password');
    if (!user) {
      return next(new AppError('Tài khoản không tồn tại!', 401));
    }

    req.user = user;
    next();
  } catch (err) {
    if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
      return next(new AppError('Token không hợp lệ hoặc đã hết hạn. Vui lòng đăng nhập lại!', 401));
    }
    next(err);
  }
};

// ---------- PHÂN QUYỀN THEO VAI TRÒ ----------
const authorizeRoles = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    return next(new AppError('Bạn không có quyền truy cập tài nguyên này!', 403));
  }
  next();
};

module.exports = { optionalAuth, protect, authorizeRoles };
