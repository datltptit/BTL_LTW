const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

<<<<<<< HEAD
const authRoutes = require('./routes/authRoutes');
const menuRoutes = require('./routes/menuRoutes');
=======
const errorHandler = require('./middleware/errorHandler');
>>>>>>> origin/bac

const app = express();

const allowedOrigins = ['http://localhost:5173', process.env.CLIENT_URL].filter(Boolean);
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
      return callback(new Error('Không được phép truy cập bởi chính sách CORS'));
    },
    credentials: true,
  })
);

app.use(express.json());

// Routes của Thành viên 2
app.use('/api/menu', require('./routes/menuRoutes'));
app.use('/api/tables', require('./routes/tableRoutes'));
app.use('/api/bookings', require('./routes/bookingRoutes'));
app.use('/api/orders', require('./routes/orderRoutes'));

// (Giữ lại các routes auth/admin của TV1 & TV3 tại đây nếu có)

app.use('/api', (req, res) => {
  res.status(404).json({ success: false, message: `Không tìm thấy API ${req.originalUrl}` });
});

<<<<<<< HEAD
app.use('/api/auth', authRoutes);
app.use('/api/menu', menuRoutes);

app.use((err, req, res, next) => {
  const status = err.statusCode || 500;
  res.status(status).json({ message: err.message || 'Lỗi server nội bộ' });
});

const PORT = process.env.PORT || 5000;
=======
// Middleware xử lý lỗi tập trung (Bắt buộc nằm cuối cùng)
app.use(errorHandler);
>>>>>>> origin/bac

const PORT = process.env.PORT || 5000;
mongoose
  .connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/ptit_bistro')
  .then(() => {
    console.log('Kết nối MongoDB thành công');
    app.listen(PORT, () => console.log(`Server chạy tại cổng ${PORT}`));
  })
  .catch((err) => console.error('Lỗi kết nối MongoDB:', err));