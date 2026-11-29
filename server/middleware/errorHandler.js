const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Lỗi hệ thống máy chủ (Internal Server Error)';

  // Lỗi sai định dạng MongoDB ObjectId
  if (err.name === 'CastError') {
    statusCode = 400;
    message = `Tham số ${err.path} không hợp lệ: ${err.value}`;
  }

  // Lỗi trùng Unique Index (VD: đặt trùng bàn/khung giờ - E11000)
  if (err.code === 11000) {
    statusCode = 409;
    message = 'Bàn này vừa được một khách hàng khác đặt xong. Vui lòng chọn bàn khác!';
  }

  // Lỗi Validation của Mongoose
  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = Object.values(err.errors)
      .map((val) => val.message)
      .join(', ');
  }

  // Lỗi JWT
  if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Token xác thực không hợp lệ. Vui lòng đăng nhập lại!';
  }
  if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại!';
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
};

module.exports = errorHandler;