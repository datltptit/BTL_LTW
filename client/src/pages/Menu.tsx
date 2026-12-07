import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Search, ShoppingBag } from 'lucide-react';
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

interface BookingOption {
  _id: string;
  bookingCode: string;
  date: string;
  timeSlot: string;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
  tableId?: { tableNumber: string };
}

const CATEGORIES = ['Tất cả', 'Khai vị', 'Món chính', 'Món lẩu', 'Đồ uống', 'Tráng miệng'];
const TABLE_OPTIONS = ['Bàn 01', 'Bàn 02', 'Bàn 03', 'Bàn 04', 'Bàn 05', 'Bàn 06', 'Bàn 07', 'Bàn 08', 'Bàn 09', 'Mang về'];

export default function Menu() {
  const [items, setItems] = useState<MenuItem[]>([]);
  const [category, setCategory] = useState('Tất cả');
  const [search, setSearch] = useState('');
  const [note, setNote] = useState('');
  const [tableNumber, setTableNumber] = useState('Mang về');
  const [bookingOptions, setBookingOptions] = useState<BookingOption[]>([]);
  const [selectedBookingId, setSelectedBookingId] = useState('');
  const [orderMessage, setOrderMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [submitting, setSubmitting] = useState(false);

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const cartItems = useSelector((state: RootState) => state.cart.items);
  const authToken = useSelector((state: RootState) => state.auth.token);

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

  useEffect(() => {
    if (!authToken) {
      setBookingOptions([]);
      setSelectedBookingId('');
      return;
    }

    let active = true;
    api.get('/bookings/my')
      .then((res) => {
        if (!active) return;
        const bookings = Array.isArray(res.data?.data) ? res.data.data : [];
        setBookingOptions(
          bookings.filter((booking: BookingOption) =>
            ['pending', 'confirmed'].includes(booking.status)
          )
        );
      })
      .catch((err) => {
        if (active) console.error('Lỗi tải lịch đặt bàn:', err);
      });

    return () => {
      active = false;
    };
  }, [authToken]);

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
    if (!authToken) {
      navigate('/login', { state: { from: '/menu' } });
      return;
    }
    setSubmitting(true);
    try {
      await api.post('/orders', {
        items: cartItems.map((i) => ({ menuItemId: i._id, quantity: i.quantity })),
        note,
        tableNumber,
        bookingId: selectedBookingId || undefined,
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
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
      <header className="mb-8">
        <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-orange-800">Từ căn bếp của chúng tôi</p>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-serif text-4xl font-semibold text-stone-900 sm:text-5xl">Thực đơn</h1>
            <p className="mt-3 max-w-xl text-sm leading-6 text-stone-500">Chọn món bạn yêu thích. Mỗi món đều được chuẩn bị tươi ngon ngay khi bạn gọi.</p>
          </div>
          <div className="rounded-2xl border border-stone-200 bg-white px-4 py-3 text-sm text-stone-600">
            <span className="font-semibold text-stone-900">{cartItems.reduce((sum, item) => sum + item.quantity, 0)}</span> món trong giỏ
          </div>
        </div>
      </header>
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        {/* Cột trái: SearchFilterBar + Lưới món ăn */}
        <div className="lg:col-span-8 space-y-6">
          {/* Tìm kiếm & Lọc danh mục */}
          <div className="space-y-4 rounded-3xl border border-stone-200 bg-white p-4 shadow-sm sm:p-5">
            <div className="relative flex-1">
              <Search size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Tìm kiếm: Nhập tên món ăn..."
                className="w-full rounded-xl border border-stone-200 bg-stone-50 py-3 pl-10 pr-4 text-sm text-stone-900 outline-none transition placeholder:text-stone-400 focus:border-orange-800 focus:bg-white focus:ring-4 focus:ring-orange-900/5"
              />
            </div>
            <div className="flex w-full flex-wrap gap-2">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  onClick={() => {
                    setCategory(cat);
                    setPage(1);
                  }}
                  className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                    category === cat
                      ? 'bg-stone-900 text-white shadow-sm'
                      : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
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
                <div key={i} className="h-72 animate-pulse rounded-3xl bg-stone-200" />
              ))}
            </div>
          ) : items.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-stone-300 bg-white p-10 text-center text-stone-500">
              Không tìm thấy món ăn phù hợp.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3">
              {items.map((item) => (
                <div
                  key={item._id}
                  className="group flex flex-col overflow-hidden rounded-3xl border border-stone-200/80 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-stone-900/10"
                >
                  <div>
                    <div className="relative h-40 w-full overflow-hidden bg-stone-100">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                      <span className="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1 text-[11px] font-semibold text-stone-700 backdrop-blur">{item.category}</span>
                    </div>
                    <div className="px-4 pt-4">
                    <h3 className="font-semibold text-stone-900">
                      {item.name}
                    </h3>
                    <p className="mt-2 pb-4 text-sm font-bold text-orange-900">
                      {formatVND(item.price)}
                    </p>
                    </div>
                  </div>
                  <button
                    disabled={!item.isAvailable}
                    onClick={() => handleAddToCart(item)}
                    className="mx-4 mb-4 rounded-full bg-stone-900 py-2.5 text-xs font-semibold text-white transition hover:bg-orange-900 disabled:cursor-not-allowed disabled:bg-stone-200 disabled:text-stone-500"
                  >
                    {item.isAvailable ? 'Thêm vào giỏ' : 'Tạm hết món'}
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
                      ? 'bg-stone-900 text-white'
                      : 'border border-stone-200 bg-white text-stone-700 hover:bg-stone-100'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Cột phải: CartSidebar (Redux Toolkit) */}
        <div className="sticky top-24 overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-lg shadow-stone-900/5 lg:col-span-4">
          <div className="flex items-center gap-3 bg-stone-900 px-5 py-4 text-white">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-amber-300"><ShoppingBag size={17} /></span>
            <div>
              <p className="text-sm font-bold">Giỏ món của bạn</p>
              <p className="mt-0.5 text-xs text-stone-300">{cartItems.length} món đã chọn</p>
            </div>
          </div>
          <div className="p-4 space-y-4">
            {orderMessage && (
              <div
                className={`text-xs p-3 rounded-lg ${
                  orderMessage.includes('thành công')
                    ? 'bg-emerald-50 border border-emerald-200 text-emerald-700'
                    : orderMessage.includes('thất bại') || orderMessage.includes('trống')
                    ? 'bg-red-50 border border-red-200 text-red-700'
                    : 'bg-stone-50 border border-stone-200 text-stone-700'
                }`}
              >
                {orderMessage}
              </div>
            )}

            {cartItems.length === 0 ? (
              <p className="py-7 text-center text-sm text-stone-400">
                Giỏ món đang trống. Chọn món ngon để bắt đầu nhé!
              </p>
            ) : (
              <>
                <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                  {cartItems.map((item) => (
                    <div
                      key={item._id}
                      className="flex items-center justify-between gap-2 rounded-2xl border border-stone-200 p-3"
                    >
                      <div>
                        <p className="text-sm font-semibold text-stone-900">
                          {item.name}
                        </p>
                        <div className="mt-1 flex items-center gap-2 text-xs text-stone-600">
                          <button
                            onClick={() => handleChangeQuantity(item._id, -1)}
                            className="rounded-md bg-stone-100 px-1.5 py-0.5 hover:bg-stone-200"
                          >
                            −
                          </button>
                          <span>x{item.quantity}</span>
                          <button
                            onClick={() => handleChangeQuantity(item._id, 1)}
                            className="rounded-md bg-stone-100 px-1.5 py-0.5 hover:bg-stone-200"
                          >
                            +
                          </button>
                          <span className="text-slate-400">|</span>
                          <span className="font-semibold text-stone-800">
                            {formatVND(item.price * item.quantity)}
                          </span>
                        </div>
                      </div>
                      <button
                        onClick={() => handleRemoveFromCart(item._id)}
                        className="px-2 text-sm font-bold text-stone-400 hover:text-red-700"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>

                {/* Chọn vị trí bàn phục vụ */}
                <div className="mt-4">
                  {authToken && (
                    <div className="mb-4">
                      <label className="mb-1.5 block text-xs font-semibold text-stone-700">
                        Liên kết lịch đặt bàn (không bắt buộc):
                      </label>
                      <select
                        value={selectedBookingId}
                        onChange={(e) => {
                          const bookingId = e.target.value;
                          setSelectedBookingId(bookingId);
                          const booking = bookingOptions.find((option) => option._id === bookingId);
                          if (booking?.tableId?.tableNumber) {
                            setTableNumber(booking.tableId.tableNumber);
                          }
                        }}
                        className="w-full rounded-xl border border-stone-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-orange-800 focus:ring-4 focus:ring-orange-900/5"
                      >
                        <option value="">Không liên kết lịch đặt bàn</option>
                        {bookingOptions.map((booking) => (
                          <option key={booking._id} value={booking._id}>
                            {booking.bookingCode} · {booking.date} · {booking.timeSlot} · {booking.tableId?.tableNumber || 'Bàn'}
                          </option>
                        ))}
                      </select>
                      <p className="mt-1.5 text-xs text-stone-500">
                        Đơn liên kết sẽ được hủy nếu lịch đặt bàn bị hủy do khách không đến.
                        {bookingOptions.length === 0 && ' Lịch đặt bàn cần thuộc tài khoản đang đăng nhập.'}
                      </p>
                    </div>
                  )}
                  <label className="mb-1.5 block text-xs font-semibold text-stone-700">
                    Vị trí bàn phục vụ:
                  </label>
                  <select
                    value={tableNumber}
                    onChange={(e) => setTableNumber(e.target.value)}
                    disabled={Boolean(selectedBookingId)}
                    className="w-full rounded-xl border border-stone-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-orange-800 focus:ring-4 focus:ring-orange-900/5"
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
                    className="w-full rounded-xl border border-stone-200 p-3 text-sm outline-none focus:border-orange-800 focus:ring-4 focus:ring-orange-900/5"
                  />
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-stone-200 pt-4">
                  <span className="text-sm font-semibold text-stone-700">
                    Tổng cộng:
                  </span>
                  <span className="text-lg font-extrabold text-orange-900">
                    {formatVND(totalPrice)}
                  </span>
                </div>

                <button
                  onClick={handleConfirmOrder}
                  disabled={submitting || cartItems.length === 0}
                  className="mt-4 w-full rounded-full bg-orange-900 py-3.5 font-bold text-white transition hover:bg-orange-950 disabled:cursor-not-allowed disabled:bg-stone-300"
                >
                  {submitting
                    ? 'Đang gửi đơn...'
                    : authToken
                      ? 'XÁC NHẬN GỌI MÓN'
                      : 'ĐĂNG NHẬP ĐỂ GỌI MÓN'}
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}