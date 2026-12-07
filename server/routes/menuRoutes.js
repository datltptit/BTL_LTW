const express = require('express');
const router = express.Router();
const {
  getAllMenu,
  getMenuById,
  createMenu,
  updateMenu,
  deleteMenu,
} = require('../controllers/menuController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

// hiển thị thực đơn
router.get('/', getAllMenu);
router.get('/:id', getMenuById);
// quyền admin thêm sửa xóa thực đơn
router.post('/', protect, authorizeRoles('admin', 'staff'), createMenu);
router.put('/:id', protect, authorizeRoles('admin', 'staff'), updateMenu);
router.delete('/:id', protect, authorizeRoles('admin', 'staff'), deleteMenu);

module.exports = router;