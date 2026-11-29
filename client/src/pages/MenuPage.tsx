import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import { apiRequest, formatVND } from '../services/api';
import type { RootState } from '../store/store';
import {
  addToCart,
  increaseQuantity,
  decreaseQuantity,
  removeFromCart,
  setOrderNote,
  setTableNumber,
  clearCart,
} from '../store/cartSlice';

interface Dish {
  _id: string;
  name: string;
  price: number;
  image?: string;
  category?: string;
}

const CATEGORIES = ['Tất cả', 'Khai vị', 'Món chính', 'Đồ uống'];
const TABLE_OPTIONS = ['Bàn 01', 'Bàn 02', 'Bàn 03', 'Bàn 04', 'Bàn 05', 'Bàn 06', 'Bàn 07', 'Bàn 08', 'Bàn 09', 'Mang về'];

export const MenuPage: React.FC = () => {
  const [dishes, setDishes] = useState<Dish[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('Tất cả');
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { items: cartItems, note, tableNumber } = useSelector((state: RootState) => state.cart);

  const totalAmount = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(true);
      const params = new URLSearchParams({
        page: String(page),
        limit: '6',
      });
      if (selectedCategory !== 'Tất cả') params.append('category', selectedCategory);
      if (searchTerm.trim()) params.append('search', searchTerm.trim());

      apiRequest<{ data: Dish[]; pagination: { totalPages: number } }>(`/menu?${params.toString()}`)
        .then((res) => {
          setDishes(res.data || []);
          setTotalPages(res.pagination?.totalPages || 1);
        })
        .catch((err) => console.error(err))
        .finally(() => setLoading(false));
    }, 300);

    return () => clearTimeout(timer);
  }, [selectedCategory, searchTerm, page]);

  const handleConfirmOrder = async () => {
    if (cartItems.length === 0) {
      alert('Giỏ hàng của bạn đang trống!');
      return;
    }
    setSubmitting(true);
    try {
      await apiRequest('/orders', {
        method: 'POST',
        body: JSON.stringify({
          items: cartItems.map((i) => ({ menuItemId: i._id, quantity: i.quantity })),
          note,
          tableNumber,
        }),
      });
      dispatch(clearCart());
      alert('Gọi món thành công! Đang chuyển sang trang theo dõi đơn...');
      navigate('/my-orders');
    } catch (error: any) {
      alert(error.message || 'Đặt món thất bại');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Cột trái: SearchFilterBar + Lưới món ăn */}
        <div className="lg:col-span-8">
          <div className="mb-6 flex flex-col gap-3 rounded-xl border border-gray-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setPage(1);
                }}
                placeholder="Tìm kiếm: Nhập tên món ăn..."
                className="w-full rounded-lg border border-gray-300 py-2 pl-9 pr-3 text-sm focus:border-red-600 focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  onClick={() => {
                    setSelectedCategory(cat);
                    setPage(1);
                  }}
                  className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
                    selectedCategory === cat
                      ? 'bg-red-700 text-white'
                      : 'border border-gray-300 bg-white text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="h-60 animate-pulse rounded-xl bg-gray-200" />
              ))}
            </div>
          ) : dishes.length === 0 ? (
            <div className="rounded-xl border border-dashed border-gray-300 bg-white p-10 text-center text-gray-500">
              Không tìm thấy món ăn phù hợp.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
              {dishes.map((dish) => (
                <div
                  key={dish._id}
                  className="flex flex-col justify-between rounded-xl border border-gray-200 bg-white p-4 shadow-sm"
                >
                  <div>
                    <div className="mb-3 h-32 w-full overflow-hidden rounded-lg bg-gray-100">
                      {dish.image ? (
                        <img src={dish.image} alt={dish.name} className="h-full w-full object-cover" />
                      ) : (
                        <div className="flex h-full items-center justify-center text-xs text-gray-400">
                          [Ảnh món]
                        </div>
                      )}
                    </div>
                    <h3 className="font-semibold text-gray-900">{dish.name}</h3>
                    <p className="mt-1 font-bold text-red-600">{formatVND(dish.price)}</p>
                  </div>

                  <button
                    onClick={() => dispatch(addToCart(dish))}
                    className="mt-4 w-full rounded-lg bg-[#242933] py-2 text-sm font-semibold text-white hover:bg-gray-800 transition"
                  >
                    + Thêm vào giỏ
                  </button>
                </div>
              ))}
            </div>
          )}

          {totalPages > 1 && (
            <div className="mt-6 flex justify-center gap-2">
              {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((p) => (
                <button
                  key={p}
                  onClick={() => setPage(p)}
                  className={`h-9 w-9 rounded-lg text-sm font-semibold ${
                    page === p ? 'bg-red-700 text-white' : 'border bg-white text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Cột phải: CartSidebar (Redux Toolkit) */}
        <aside className="lg:col-span-4">
          <div className="sticky top-20 overflow-hidden rounded-xl border-2 border-red-700 bg-white shadow-md">
            <div className="bg-red-700 py-3 text-center text-sm font-bold uppercase tracking-wide text-white">
              Giỏ món (Redux Toolkit)
            </div>

            <div className="p-4">
              {cartItems.length === 0 ? (
                <p className="py-8 text-center text-sm text-gray-400">Chưa có món nào trong giỏ.</p>
              ) : (
                <div className="max-h-64 space-y-3 overflow-y-auto pr-1">
                  {cartItems.map((item) => (
                    <div
                      key={item._id}
                      className="flex items-start justify-between rounded-lg border border-gray-200 p-3"
                    >
                      <div>
                        <p className="text-sm font-semibold text-gray-900">{item.name}</p>
                        <div className="mt-1.5 flex items-center gap-2 text-xs text-gray-600">
                          <button
                            onClick={() => dispatch(decreaseQuantity(item._id))}
                            className="rounded border px-1.5 py-0.5 font-bold hover:bg-gray-100"
                          >
                            -
                          </button>
                          <span>x{item.quantity}</span>
                          <button
                            onClick={() => dispatch(increaseQuantity(item._id))}
                            className="rounded border px-1.5 py-0.5 font-bold hover:bg-gray-100"
                          >
                            +
                          </button>
                          <span>|</span>
                          <span className="font-semibold text-gray-800">
                            {formatVND(item.price * item.quantity)}
                          </span>
                        </div>
                      </div>

                      <button
                        onClick={() => dispatch(removeFromCart(item._id))}
                        className="text-red-500 hover:text-red-700"
                        title="Xóa món"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* Chọn vị trí bàn phục vụ */}
              <div className="mt-4">
                <label className="mb-1 block text-xs font-semibold text-gray-700">Vị trí bàn phục vụ:</label>
                <select
                  value={tableNumber}
                  onChange={(e) => dispatch(setTableNumber(e.target.value))}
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
                  onChange={(e) => dispatch(setOrderNote(e.target.value))}
                  placeholder="Ghi chú bếp: Ít cay, không hành..."
                  className="w-full rounded-lg border border-gray-300 p-2.5 text-sm focus:border-red-600 focus:outline-none"
                />
              </div>

              <div className="mt-4 flex items-center justify-between border-t pt-3">
                <span className="text-sm font-semibold text-gray-700">Tổng cộng:</span>
                <span className="text-lg font-extrabold text-red-600">{formatVND(totalAmount)}</span>
              </div>

              <button
                onClick={handleConfirmOrder}
                disabled={submitting || cartItems.length === 0}
                className="mt-4 w-full rounded-lg bg-emerald-700 py-3 text-sm font-bold uppercase text-white hover:bg-emerald-600 disabled:cursor-not-allowed disabled:opacity-50 transition"
              >
                {submitting ? 'Đang gửi đơn...' : 'Xác nhận gọi món'}
              </button>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};