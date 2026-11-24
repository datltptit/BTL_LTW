const mongoose = require('mongoose');

const menuItemSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Vui lòng nhập tên món ăn'],
      trim: true,
    },
    description: {
      type: String,
      default: '',
    },
    price: {
      type: Number,
      required: [true, 'Vui lòng nhập giá món ăn'],
      min: [0, 'Giá không được nhỏ hơn 0'],
    },
    image: {
      type: String,
      default: 'https://via.placeholder.com/300x200?text=Mon+An',
    },
    category: {
      type: String,
      required: [true, 'Vui lòng chọn danh mục'],
      enum: ['Khai vị', 'Món chính', 'Món lẩu', 'Đồ uống', 'Tráng miệng'],
    },
    isAvailable: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('MenuItem', menuItemSchema);