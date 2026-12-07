import { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';
import { type RootState } from '../store/store';
import api from '../services/api';
import { ArrowLeft, Check, ShoppingBag } from 'lucide-react';
import {
  updateQuantity,
  removeFromCart,
  clearCart,
} from '../store/cartSlice';

interface BookingOption {
  _id: string;
  bookingCode: string;
  date: string;
  timeSlot: string;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
  tableId?: { tableNumber: string };
}

export default function Cart() {
  const { items } = useSelector((state: RootState) => state.cart);
  const token = useSelector((state: RootState) => state.auth.token);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [ordered, setOrdered] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [orderError, setOrderError] = useState('');
  const [bookings, setBookings] = useState<BookingOption[]>([]);
  const [selectedBookingId, setSelectedBookingId] = useState('');

  useEffect(() => {
    if (!token) {
      setBookings([]);
      setSelectedBookingId('');
      return;
    }

    let active = true;
    api.get('/bookings/my')
      .then((res) => {
        if (!active) return;
        const data = Array.isArray(res.data?.data) ? res.data.data : [];
        setBookings(
          data.filter((booking: BookingOption) =>
            ['pending', 'confirmed'].includes(booking.status)
          )
        );
      })
      .catch((error) => {
        if (active) console.error('Lỗi tải lịch đặt bàn:', error);
      });

    return () => {
      active = false;
    };
  }, [token]);

  const totalPrice = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const handleCheckout = async () => {
    if (!token) {
      navigate('/login', { state: { from: '/cart' } });
      return;
    }

    setSubmitting(true);
    setOrderError('');
    try {
      await api.post('/orders', {
        items: items.map((item) => ({
          menuItemId: item._id,
          quantity: item.quantity,
        })),
        bookingId: selectedBookingId || undefined,
        tableNumber: bookings.find((booking) => booking._id === selectedBookingId)?.tableId?.tableNumber,
      });
      dispatch(clearCart());
      setOrdered(true);
    } catch (error: unknown) {
      const message = axios.isAxiosError<{ message?: string }>(error)
        ? error.response?.data?.message || 'Không thể đặt món. Vui lòng thử lại.'
        : error instanceof Error
          ? error.message
          : 'Không thể đặt món. Vui lòng thử lại.';
      setOrderError(message);
    } finally {
      setSubmitting(false);
    }
  };

  if (ordered) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-700"><Check size={30} /></div>
        <h2 className="mb-4 font-serif text-3xl font-semibold text-stone-900">
          Đặt món thành công!
        </h2>
        <p className="mb-8 text-stone-500">
          Nhà hàng đã ghi nhận yêu cầu của bạn và sẽ chuẩn bị ngay.
        </p>
        <Link
          to="/menu"
          className="inline-flex items-center gap-2 rounded-full bg-stone-900 px-6 py-3 font-semibold text-white transition hover:bg-orange-900"
        >
          <ArrowLeft size={16} /> Quay lại thực đơn
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
      <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-orange-800">Sẵn sàng cho bữa ăn ngon?</p>
      <h1 className="mb-8 font-serif text-4xl font-semibold text-stone-900 sm:text-5xl">Giỏ hàng</h1>

      {items.length === 0 ? (
        <div className="rounded-3xl border border-stone-200 bg-white px-6 py-14 text-center shadow-sm">
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-stone-100 text-stone-500"><ShoppingBag size={23} /></div>
          <p className="mb-6 text-stone-500">Giỏ hàng của bạn vẫn đang chờ món ngon.</p>
          <Link
            to="/menu"
            className="inline-flex rounded-full bg-stone-900 px-6 py-3 font-semibold text-white transition hover:bg-orange-900"
          >
            Khám phá thực đơn
          </Link>
        </div>
      ) : (
        <div className="grid items-start gap-6 lg:grid-cols-[1fr_340px]">
          <div className="divide-y divide-stone-100 overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-sm">
            {items.map((item) => (
              <div
                key={item._id}
                className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center sm:p-6"
              >
                <div className="flex items-center gap-4">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-20 w-20 rounded-2xl bg-stone-100 object-cover"
                  />
                  <div>
                    <h3 className="font-semibold text-stone-900">{item.name}</h3>
                    <p className="mt-1 text-sm font-medium text-orange-900">
                      {item.price.toLocaleString('vi-VN')} đ
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="flex items-center overflow-hidden rounded-full border border-stone-200">
                    <button
                      onClick={() =>
                        dispatch(
                          updateQuantity({
                            id: item._id,
                            quantity: item.quantity - 1,
                          })
                        )
                      }
                      className="px-3 py-1.5 text-stone-700 transition hover:bg-stone-100"
                    >
                      -
                    </button>
                    <span className="px-4 py-1.5 text-sm font-semibold text-stone-800">
                      {item.quantity}
                    </span>
                    <button
                      onClick={() =>
                        dispatch(
                          updateQuantity({
                            id: item._id,
                            quantity: item.quantity + 1,
                          })
                        )
                      }
                      className="px-3 py-1.5 text-stone-700 transition hover:bg-stone-100"
                    >
                      +
                    </button>
                  </div>

                  <button
                    onClick={() => dispatch(removeFromCart(item._id))}
                    className="text-sm font-medium text-stone-400 transition hover:text-red-700"
                  >
                    Xóa
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="sticky top-24 rounded-3xl border border-stone-200 bg-white p-6 shadow-sm">
            <div className="mb-5">
              <span className="text-sm text-stone-500">Tổng thanh toán</span>
              <p className="mt-1 text-2xl font-bold text-orange-900">
                {totalPrice.toLocaleString('vi-VN')} đ
              </p>
            </div>
            {token && (
              <div className="mb-5">
                <label className="mb-1.5 block text-xs font-semibold text-stone-700">
                  Liên kết lịch đặt bàn (không bắt buộc)
                </label>
                <select
                  value={selectedBookingId}
                  onChange={(e) => setSelectedBookingId(e.target.value)}
                  className="w-full rounded-xl border border-stone-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-orange-800 focus:ring-4 focus:ring-orange-900/5"
                >
                  <option value="">Không liên kết lịch đặt bàn</option>
                  {bookings.map((booking) => (
                    <option key={booking._id} value={booking._id}>
                      {booking.bookingCode} · {booking.date} · {booking.timeSlot} · {booking.tableId?.tableNumber || 'Bàn'}
                    </option>
                  ))}
                </select>
                {bookings.length === 0 && (
                  <p className="mt-1.5 text-xs text-stone-500">
                    Bạn chưa có lịch đặt bàn đang hoạt động trên tài khoản này.
                  </p>
                )}
                {bookings.length > 0 && (
                  <p className="mt-1.5 text-xs text-stone-500">
                    Đơn liên kết sẽ được hủy nếu lịch đặt bàn bị hủy do khách không đến.
                  </p>
                )}
              </div>
            )}
            <p className="mb-5 border-t border-stone-100 pt-4 text-xs leading-5 text-stone-500">Phí giao hàng và các yêu cầu đặc biệt sẽ được xác nhận khi nhà hàng tiếp nhận đơn.</p>
            {orderError && (
              <p className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                {orderError}
              </p>
            )}
            <button
              onClick={handleCheckout}
              disabled={submitting}
              className="w-full cursor-pointer rounded-full bg-stone-900 px-8 py-3 font-semibold text-white transition hover:bg-orange-900 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting
                ? 'Đang gửi đơn...'
                : token
                  ? 'Xác nhận đặt món'
                  : 'Đăng nhập để đặt món'}
            </button>
            <Link to="/menu" className="mt-4 flex items-center justify-center gap-2 text-sm font-medium text-stone-500 transition hover:text-stone-900"><ArrowLeft size={14} /> Tiếp tục chọn món</Link>
          </div>
        </div>
      )}
    </div>
  );
}