const express = require('express');
const router = express.Router();
const {
  getAllMenu,
  getMenuById,
  createMenu,
  updateMenu,
  deleteMenu,
} = require('../controllers/menuController');
const { protect, authorize } = require('../middlewares/authMiddleware');

router.get('/', getAllMenu);
router.get('/:id', getMenuById);
router.post('/', protect, authorize('admin', 'staff'), createMenu);
router.put('/:id', protect, authorize('admin', 'staff'), updateMenu);
router.delete('/:id', protect, authorize('admin', 'staff'), deleteMenu);

module.exports = router;