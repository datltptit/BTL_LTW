const jwt = require('jsonwebtoken');
const AppError = require('../utils/AppError');

const getSecret = () => process.env.JWT_SECRET || 'ptit_bistro_secret';

// Đọc thông tin user nếu có token, không chặn khách vãng lai
const optionalAuth = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    try {
      const token = authHeader.split(' ')[1];
      req.user = jwt.verify(token, getSecret());
    } catch (err) {
      // Bỏ qua token lỗi ở chế độ optional
    }
  }
  next();
};

// Bắt buộc đăng nhập
const protect = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next(new AppError('Bạn cần đăng nhập để thực hiện thao tác này!', 401));
  }
  try {
    const token = authHeader.split(' ')[1];
    req.user = jwt.verify(token, getSecret());
    next();
  } catch (err) {
    next(err);
  }
};

// Phân quyền theo vai trò
const authorizeRoles = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    return next(new AppError('Bạn không có quyền truy cập tài nguyên này!', 403));
  }
  next();
};

module.exports = { optionalAuth, protect, authorizeRoles };