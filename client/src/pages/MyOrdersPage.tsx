import React, { useCallback, useEffect, useState } from 'react';
import { Check } from 'lucide-react';
import { apiRequest, formatVND } from '../services/api';

interface OrderItem {
  name: string;
  quantity: number;
  price: number;
}

interface Order {
  _id: string;
  orderCode: string;
  tableNumber: string;
  totalAmount: number;
  status: 'pending' | 'cooking' | 'serving' | 'completed' | 'cancelled';
  createdAt: string;
  items: OrderItem[];
}

interface Booking {
  _id: string;
  bookingCode: string;
  date: string;
  timeSlot: string;
  guestCount: number;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
  tableId?: { tableNumber: string };
}

const STEPS = [
  { key: 'pending', label: '1. Chờ xác nhận' },
  { key: 'cooking', label: '2. Bếp đang nấu' },
  { key: 'serving', label: '3. Đang phục vụ' },
  { key: 'completed', label: '4. Hoàn tất' },
];

export const MyOrdersPage: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);

  const fetchData = useCallback(async () => {
    try {
      const [ordersRes, bookingsRes] = await Promise.all([
        apiRequest<{ data: Order[] }>('/orders/my'),
        apiRequest<{ data: Booking[] }>('/bookings/my'),
      ]);
      setOrders(ordersRes.data || []);
      setBookings(bookingsRes.data || []);
    } catch (err) {
      console.error('Lỗi tải lịch sử:', err);
    }
  }, []);

  // Tự động polling mỗi 15 giây để cập nhật tiến trình đơn
  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 15000);
    return () => clearInterval(interval);
  }, [fetchData]);

  const handleCancelOrder = async (orderId: string) => {
    if (!window.confirm('Bạn có chắc chắn muốn hủy đơn món này?')) return;
    try {
      await apiRequest(`/orders/${orderId}/cancel`, { method: 'PATCH' });
      fetchData();
    } catch (error: any) {
      alert(error.message);
    }
  };

  const handleCancelBooking = async (bookingId: string) => {
    if (!window.confirm('Bạn có chắc chắn muốn hủy lịch đặt bàn này?')) return;
    try {
      await apiRequest(`/bookings/${bookingId}/cancel`, { method: 'PATCH' });
      fetchData();
    } catch (error: any) {
      alert(error.message);
    }
  };

  const activeOrder = orders.find((o) => ['pending', 'cooking', 'serving'].includes(o.status));
  const activeStepIndex = activeOrder
    ? STEPS.findIndex((s) => s.key === activeOrder.status)
    : -1;

  return (
    <div className="mx-auto max-w-7xl space-y-7 px-4 py-8 sm:px-6 sm:py-10">
      <header>
        <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-orange-800">Mọi thứ trong tầm mắt</p>
        <h1 className="font-serif text-4xl font-semibold text-stone-900 sm:text-5xl">Đơn hàng của tôi</h1>
        <p className="mt-3 text-sm text-stone-500">Theo dõi món ăn và lịch đặt bàn của bạn tại đây.</p>
      </header>
      {/* OrderStatusStepper (Thanh tiến trình 4 bước) */}
      {activeOrder && (
        <section className="rounded-3xl border border-stone-200 bg-white p-5 shadow-sm sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm font-bold text-stone-900">
            <span>
              ĐƠN HÀNG ĐANG PHỤC VỤ: {activeOrder.orderCode} &nbsp;|&nbsp; {activeOrder.tableNumber} &nbsp;|&nbsp; Tổng:{' '}
              <span className="text-orange-900">{formatVND(activeOrder.totalAmount)}</span>
            </span>
            <span className="text-xs font-normal text-stone-500">Tự động cập nhật mỗi 15 giây</span>
          </div>

          <div className="my-8 grid grid-cols-4 items-center">
            {STEPS.map((step, idx) => {
              const done = idx <= activeStepIndex;
              return (
                <div key={step.key} className="relative flex flex-col items-center">
                  {idx > 0 && (
                    <div
                      className={`absolute right-1/2 top-4 -z-0 h-1 w-full ${
                        idx <= activeStepIndex                         ? 'bg-emerald-600' : 'bg-stone-200'
                      }`}
                    />
                  )}
                  <div
                    className={`z-10 flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold ${
                      done ? 'bg-emerald-700 text-white' : 'bg-stone-200 text-stone-500'
                    }`}
                  >
                    {done ? <Check className="h-4 w-4" /> : idx + 1}
                  </div>
                  <span
                    className={`mt-2 text-center text-xs font-semibold ${
                      done ? 'text-emerald-700' : 'text-stone-500'
                    }`}
                  >
                    {step.label}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-stone-200 pt-4 text-sm">
            <p className="text-stone-700">
              <span className="font-semibold">Chi tiết món: </span>
              {activeOrder.items.map((i) => `${i.name} (x${i.quantity})`).join(', ')}
            </p>

            {activeOrder.status === 'pending' && (
              <button
                onClick={() => handleCancelOrder(activeOrder._id)}
                className="rounded-full border border-red-200 bg-red-50 px-4 py-2 text-xs font-semibold text-red-700 transition hover:bg-red-100"
              >
                Hủy đơn (nếu chưa nấu)
              </button>
            )}
          </div>
        </section>
      )}

      <section className="overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-sm">
        <div className="border-b border-stone-100 px-5 py-5 sm:px-7">
          <p className="text-xs font-bold uppercase tracking-[0.15em] text-orange-800">Lịch sử</p>
          <h2 className="mt-1 font-serif text-2xl font-semibold text-stone-900">Lịch sử đặt bàn</h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] border-collapse text-left text-sm">
            <thead>
              <tr className="bg-stone-50 text-[11px] font-bold uppercase tracking-wide text-stone-500">
                <th className="px-5 py-3.5">Mã đặt bàn</th>
                <th className="px-5 py-3.5">Ngày</th>
                <th className="px-5 py-3.5">Khung giờ</th>
                <th className="px-5 py-3.5">Bàn / Số khách</th>
                <th className="px-5 py-3.5">Trạng thái</th>
                <th className="px-5 py-3.5">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 text-stone-700">
              {bookings.map((b) => (
                <tr key={b._id} className="transition hover:bg-stone-50">
                  <td className="px-5 py-4 font-semibold text-stone-900">{b.bookingCode}</td>
                  <td className="px-5 py-4">{b.date}</td>
                  <td className="px-5 py-4">{b.timeSlot}</td>
                  <td className="px-5 py-4">
                    {b.tableId?.tableNumber || 'Bàn'} ({b.guestCount} khách)
                  </td>
                  <td className="px-5 py-4 font-semibold">
                    {b.status === 'confirmed' && <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs text-emerald-700">Đã xác nhận</span>}
                    {b.status === 'pending' && <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs text-amber-700">Chờ duyệt</span>}
                    {b.status === 'completed' && <span className="rounded-full bg-stone-100 px-2.5 py-1 text-xs text-stone-600">Hoàn tất</span>}
                    {b.status === 'cancelled' && <span className="rounded-full bg-red-50 px-2.5 py-1 text-xs text-red-700">Đã hủy</span>}
                  </td>
                  <td className="px-5 py-4">
                    {['pending', 'confirmed'].includes(b.status) ? (
                      <button
                        onClick={() => handleCancelBooking(b._id)}
                        className="font-medium text-red-700 hover:underline"
                      >
                        Hủy bàn
                      </button>
                    ) : (
                      <span className="text-stone-400">—</span>
                    )}
                  </td>
                </tr>
              ))}
              {bookings.length === 0 && (
                <tr>
                  <td colSpan={6} className="p-10 text-center text-stone-400">
                    Bạn chưa có lịch sử đặt bàn nào.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-sm">
        <div className="border-b border-stone-100 px-5 py-5 sm:px-7">
          <p className="text-xs font-bold uppercase tracking-[0.15em] text-orange-800">Lịch sử</p>
          <h2 className="mt-1 font-serif text-2xl font-semibold text-stone-900">Lịch sử gọi món</h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] border-collapse text-left text-sm">
            <thead>
              <tr className="bg-stone-50 text-[11px] font-bold uppercase tracking-wide text-stone-500">
                <th className="px-5 py-3.5">Mã đơn</th>
                <th className="px-5 py-3.5">Ngày / Giờ</th>
                <th className="px-5 py-3.5">Số món</th>
                <th className="px-5 py-3.5">Tổng tiền</th>
                <th className="px-5 py-3.5">Trạng thái</th>
                <th className="px-5 py-3.5">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 text-stone-700">
              {orders.map((o) => (
                <tr key={o._id} className="transition hover:bg-stone-50">
                  <td className="px-5 py-4 font-semibold text-stone-900">{o.orderCode}</td>
                  <td className="px-5 py-4">
                    {new Date(o.createdAt).toLocaleString('vi-VN', {
                      day: '2-digit',
                      month: '2-digit',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </td>
                  <td className="px-5 py-4">{o.items.length} món</td>
                  <td className="px-5 py-4 font-semibold text-stone-900">{formatVND(o.totalAmount)}</td>
                  <td className="px-5 py-4 font-semibold">
                    {o.status === 'pending' && <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs text-amber-700">Chờ xác nhận</span>}
                    {o.status === 'cooking' && <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs text-blue-700">Bếp đang nấu</span>}
                    {o.status === 'serving' && <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-xs text-indigo-700">Đang phục vụ</span>}
                    {o.status === 'completed' && <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs text-emerald-700">Hoàn tất</span>}
                    {o.status === 'cancelled' && <span className="rounded-full bg-red-50 px-2.5 py-1 text-xs text-red-700">Đã hủy</span>}
                  </td>
                  <td className="px-5 py-4">
                    {o.status === 'pending' ? (
                      <button
                        onClick={() => handleCancelOrder(o._id)}
                        className="font-medium text-red-700 hover:underline"
                      >
                        Hủy đơn
                      </button>
                    ) : (
                      <span className="text-stone-400">—</span>
                    )}
                  </td>
                </tr>
              ))}
              {orders.length === 0 && (
                <tr>
                  <td colSpan={6} className="p-10 text-center text-stone-400">
                    Bạn chưa có lịch sử gọi món nào.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};