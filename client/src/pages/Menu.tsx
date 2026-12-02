import { useEffect, useState, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import api, { formatVND } from '../services/api';
import type { RootState } from '../store/store';
import {
  addToCart,
  updateQuantity,
  removeFromCart,
  clearCart,
} from '../store/cartSlice';

interface MenuItem {
  _id: string;
  name: string;
  description: string;
  price: number;
  image: string;
  category: string;
  isAvailable: boolean;
}

const CATEGORIES = ['Tất cả', 'Khai vị', 'Món chính', 'Món lẩu', 'Đồ uống', 'Tráng miệng'];
const TABLE_OPTIONS = ['Bàn 01', 'Bàn 02', 'Bàn 03', 'Bàn 04', 'Bàn 05', 'Bàn 06', 'Bàn 07', 'Bàn 08', 'Bàn 09', 'Mang về'];

export default function Menu() {
  const [items, setItems] = useState<MenuItem[]>([]);
  const [category, setCategory] = useState('Tất cả');
  const [search, setSearch] = useState('');
  const [note, setNote] = useState('');
  const [tableNumber, setTableNumber] = useState('Mang về');
  const [orderMessage, setOrderMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [submitting, setSubmitting] = useState(false);

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const cartItems = useSelector((state: RootState) => state.cart.items);

  const totalPrice = cartItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const fetchMenu = useCallback(async () => {
    setLoading(true);
    try {
      const params: Record<string, string> = {
        page: String(page),
        limit: '6',
      };
      if (category !== 'Tất cả') params.category = category;
      if (search.trim()) params.search = search.trim();

      const res = await api.get('/menu', { params });
      const data = res.data?.data ?? res.data ?? [];
      const pagination = res.data?.pagination ?? {};
      setItems(Array.isArray(data) ? data : []);
      setTotalPages(pagination.totalPages || 1);
    } catch (err) {
      console.error('Lỗi tải thực đơn:', err);
    } finally {
      setLoading(false);
    }
  }, [category, search, page]);

  useEffect(() => {
    const timer = setTimeout(fetchMenu, 300);
    return () => clearTimeout(timer);
  }, [category, search, page, fetchMenu]);

  const handleAddToCart = (item: MenuItem) => {
    dispatch(
      addToCart({
        _id: item._id,
        name: item.name,
        price: item.price,
        image: item.image,
      })
    );
    setOrderMessage(`Đã thêm ${item.name} vào giỏ hàng`);
    setTimeout(() => setOrderMessage(''), 2000);
  };

  const handleChangeQuantity = (id: string, delta: number) => {
    const item = cartItems.find((i) => i._id === id);
    if (!item) return;
    dispatch(updateQuantity({ id, quantity: item.quantity + delta }));
  };

  const handleRemoveFromCart = (id: string) => {
    dispatch(removeFromCart(id));
  };

  const handleConfirmOrder = async () => {
    if (cartItems.length === 0) {
      setOrderMessage('Giỏ hàng của bạn đang trống!');
      setTimeout(() => setOrderMessage(''), 3000);
      return;
    }
    setSubmitting(true);
    try {
      await api.post('/orders', {
        items: cartItems.map((i) => ({ menuItemId: i._id, quantity: i.quantity })),
        note,
        tableNumber,
      });
      dispatch(clearCart());
      setNote('');
      setTableNumber('Mang về');
      setOrderMessage('Gọi món thành công! Đang chuyển sang trang theo dõi đơn...');
      setTimeout(() => navigate('/my-orders'), 1500);
    } catch (error: any) {
      setOrderMessage(error.response?.data?.message || 'Đặt món thất bại');
      setTimeout(() => setOrderMessage(''), 3000);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Cột trái: SearchFilterBar + Lưới món ăn */}
        <div className="lg:col-span-8 space-y-6">
          {/* Tìm kiếm & Lọc danh mục */}
          <div className="bg-white border border-gray-200 rounded-xl p-4 flex flex-col sm:flex-row gap-3 items-center shadow-sm">
            <div className="relative flex-1">
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Tìm kiếm: Nhập tên món ăn..."
                className="w-full pl-9 pr-4 py-2 bg-gray-50 border border-gray-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:border-red-600"
              />
            </div>
            <div className="flex flex-wrap gap-2 w-full sm:w-auto">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  onClick={() => {
                    setCategory(cat);
                    setPage(1);
                  }}
                  className={`px-3.5 py-2 rounded-lg text-xs font-medium transition cursor-pointer ${
                    category === cat
                      ? 'bg-red-700 text-white'
                      : 'bg-gray-100 text-slate-700 hover:bg-gray-200'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Danh sách món ăn */}
          {loading ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="h-72 animate-pulse rounded-xl bg-gray-200" />
              ))}
            </div>
          ) : items.length === 0 ? (
            <div className="rounded-xl border border-dashed border-gray-300 bg-white p-10 text-center text-gray-500">
              Không tìm thấy món ăn phù hợp.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3">
              {items.map((item) => (
                <div
                  key={item._id}
                  className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm flex flex-col justify-between"
                >
                  <div>
                    <div className="mb-3 h-36 w-full overflow-hidden rounded-lg bg-gray-100">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-full w-full object-cover rounded-lg"
                      />
                    </div>
                    <h3 className="font-semibold text-slate-900 mb-1">
                      {item.name}
                    </h3>
                    <p className="text-red-600 font-bold text-sm mb-3">
                      {formatVND(item.price)}
                    </p>
                  </div>
                  <button
                    disabled={!item.isAvailable}
                    onClick={() => handleAddToCart(item)}
                    className="w-full bg-slate-900 hover:bg-slate-800 disabled:bg-gray-300 disabled:text-gray-500 text-white text-xs font-semibold py-2.5 rounded-lg transition cursor-pointer disabled:cursor-not-allowed"
                  >
                    {item.isAvailable ? '+ Thêm vào giỏ' : 'Hết món'}
                  </button>
                </div>
              ))}
            </div>
          )}
          {/* Phân trang */}
          {totalPages > 1 && (
            <div className="mt-6 flex justify-center gap-2">
              {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((p) => (
                <button
                  key={p}
                  onClick={() => setPage(p)}
                  className={`h-9 w-9 rounded-lg text-sm font-semibold ${
                    page === p
                      ? 'bg-red-700 text-white'
                      : 'border bg-white text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Cột phải: CartSidebar (Redux Toolkit) */}
        <div className="lg:col-span-4 bg-white border-2 border-red-600 rounded-2xl overflow-hidden shadow-sm sticky top-20">
          <div className="bg-red-700 text-white text-center font-bold py-3.5 text-sm tracking-wide">
            GIỎ MÓN (Redux Toolkit)
          </div>
          <div className="p-4 space-y-4">
            {orderMessage && (
              <div
                className={`text-xs p-3 rounded-lg ${
                  orderMessage.includes('thành công')
                    ? 'bg-emerald-50 border border-emerald-400 text-emerald-700'
                    : orderMessage.includes('thất bại') || orderMessage.includes('trống')
                    ? 'bg-red-50 border border-red-400 text-red-700'
                    : 'bg-gray-50 border border-gray-300 text-gray-700'
                }`}
              >
                {orderMessage}
              </div>
            )}

            {cartItems.length === 0 ? (
              <p className="text-slate-400 text-sm text-center py-6">
                Chưa có món nào trong giỏ.
              </p>
            ) : (
              <>
                <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                  {cartItems.map((item) => (
                    <div
                      key={item._id}
                      className="border border-gray-200 rounded-lg p-3 flex items-center justify-between gap-2"
                    >
                      <div>
                        <p className="font-medium text-sm text-slate-900">
                          {item.name}
                        </p>
                        <div className="flex items-center gap-2 mt-1 text-xs text-slate-600">
                          <button
                            onClick={() => handleChangeQuantity(item._id, -1)}
                            className="px-1.5 py-0.5 bg-gray-100 hover:bg-gray-200 rounded cursor-pointer"
                          >
                            −
                          </button>
                          <span>x{item.quantity}</span>
                          <button
                            onClick={() => handleChangeQuantity(item._id, 1)}
                            className="px-1.5 py-0.5 bg-gray-100 hover:bg-gray-200 rounded cursor-pointer"
                          >
                            +
                          </button>
                          <span className="text-slate-400">|</span>
                          <span className="font-medium text-slate-800">
                            {formatVND(item.price * item.quantity)}
                          </span>
                        </div>
                      </div>
                      <button
                        onClick={() => handleRemoveFromCart(item._id)}
                        className="text-red-500 hover:text-red-700 font-bold text-sm px-2 cursor-pointer"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>

                {/* Chọn vị trí bàn phục vụ */}
                <div className="mt-4">
                  <label className="mb-1 block text-xs font-semibold text-gray-700">
                    Vị trí bàn phục vụ:
                  </label>
                  <select
                    value={tableNumber}
                    onChange={(e) => setTableNumber(e.target.value)}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-red-600 focus:outline-none"
                  >
                    {TABLE_OPTIONS.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Ghi chú bếp */}
                <div className="mt-3">
                  <textarea
                    rows={2}
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Ghi chú bếp: Ít cay, không hành..."
                    className="w-full rounded-lg border border-gray-300 p-2.5 text-sm focus:border-red-600 focus:outline-none"
                  />
                </div>

                <div className="mt-4 flex items-center justify-between border-t pt-3">
                  <span className="text-sm font-semibold text-gray-700">
                    Tổng cộng:
                  </span>
                  <span className="text-lg font-extrabold text-red-600">
                    {formatVND(totalPrice)}
                  </span>
                </div>

                <button
                  onClick={handleConfirmOrder}
                  disabled={submitting || cartItems.length === 0}
                  className="mt-4 w-full rounded-lg bg-emerald-700 hover:bg-emerald-800 disabled:bg-gray-300 text-white font-bold py-3 rounded-xl transition cursor-pointer disabled:cursor-not-allowed"
                >
                  {submitting ? 'Đang gửi đơn...' : 'XÁC NHẬN GỌI MÓN'}
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}