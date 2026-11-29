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
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6">
      {/* OrderStatusStepper (Thanh tiến trình 4 bước) */}
      {activeOrder && (
        <section className="rounded-xl border-2 border-amber-500 bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm font-bold text-gray-800">
            <span>
              ĐƠN HÀNG ĐANG PHỤC VỤ: {activeOrder.orderCode} &nbsp;|&nbsp; {activeOrder.tableNumber} &nbsp;|&nbsp; Tổng:{' '}
              <span className="text-red-600">{formatVND(activeOrder.totalAmount)}</span>
            </span>
            <span className="text-xs font-normal text-gray-500">Tự động cập nhật mỗi 15 giây</span>
          </div>

          <div className="my-8 grid grid-cols-4 items-center">
            {STEPS.map((step, idx) => {
              const done = idx <= activeStepIndex;
              return (
                <div key={step.key} className="relative flex flex-col items-center">
                  {idx > 0 && (
                    <div
                      className={`absolute right-1/2 top-4 -z-0 h-1 w-full ${
                        idx <= activeStepIndex ? 'bg-emerald-600' : 'bg-gray-200'
                      }`}
                    />
                  )}
                  <div
                    className={`z-10 flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold ${
                      done ? 'bg-emerald-700 text-white' : 'bg-gray-300 text-gray-700'
                    }`}
                  >
                    {done ? <Check className="h-4 w-4" /> : idx + 1}
                  </div>
                  <span
                    className={`mt-2 text-center text-xs font-semibold ${
                      done ? 'text-emerald-700' : 'text-gray-500'
                    }`}
                  >
                    {step.label}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t pt-4 text-sm">
            <p className="text-gray-700">
              <span className="font-semibold">Chi tiết món: </span>
              {activeOrder.items.map((i) => `${i.name} (x${i.quantity})`).join(', ')}
            </p>

            {activeOrder.status === 'pending' && (
              <button
                onClick={() => handleCancelOrder(activeOrder._id)}
                className="rounded-lg border border-red-400 bg-red-50 px-4 py-2 text-xs font-semibold text-red-700 hover:bg-red-100 transition"
              >
                Hủy đơn (nếu chưa nấu)
              </button>
            )}
          </div>
        </section>
      )}

      {/* Bảng Lịch sử Đặt bàn & Đơn hàng */}
      <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-base font-bold uppercase text-gray-800">
          Lịch sử đặt bàn & đơn hàng
        </h2>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="bg-gray-100 text-xs font-semibold uppercase text-gray-600">
                <th className="p-3">Mã</th>
                <th className="p-3">Ngày / Giờ</th>
                <th className="p-3">Loại</th>
                <th className="p-3">Tổng tiền</th>
                <th className="p-3">Trạng thái</th>
                <th className="p-3">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {bookings.map((b) => (
                <tr key={b._id} className="hover:bg-gray-50">
                  <td className="p-3 font-semibold">{b.bookingCode}</td>
                  <td className="p-3">
                    {b.date} - {b.timeSlot.split('-')[0].trim()}
                  </td>
                  <td className="p-3">
                    Đặt {b.tableId?.tableNumber || 'bàn'} ({b.guestCount} khách)
                  </td>
                  <td className="p-3 text-gray-400">—</td>
                  <td className="p-3 font-semibold">
                    {b.status === 'confirmed' && <span className="text-emerald-600">Đã xác nhận</span>}
                    {b.status === 'pending' && <span className="text-amber-600">Chờ duyệt</span>}
                    {b.status === 'completed' && <span className="text-gray-600">Hoàn tất</span>}
                    {b.status === 'cancelled' && <span className="text-red-600">Đã hủy</span>}
                  </td>
                  <td className="p-3">
                    {['pending', 'confirmed'].includes(b.status) ? (
                      <button
                        onClick={() => handleCancelBooking(b._id)}
                        className="font-medium text-red-600 hover:underline"
                      >
                        Hủy bàn
                      </button>
                    ) : (
                      <span className="text-gray-400">—</span>
                    )}
                  </td>
                </tr>
              ))}

              {orders.map((o) => (
                <tr key={o._id} className="hover:bg-gray-50">
                  <td className="p-3 font-semibold">{o.orderCode}</td>
                  <td className="p-3">
                    {new Date(o.createdAt).toLocaleString('vi-VN', {
                      day: '2-digit',
                      month: '2-digit',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </td>
                  <td className="p-3">Gọi món ({o.items.length} món)</td>
                  <td className="p-3 font-semibold text-gray-900">{formatVND(o.totalAmount)}</td>
                  <td className="p-3 font-semibold">
                    {o.status === 'pending' && <span className="text-amber-600">Chờ xác nhận</span>}
                    {o.status === 'cooking' && <span className="text-blue-600">Bếp đang nấu</span>}
                    {o.status === 'serving' && <span className="text-indigo-600">Đang phục vụ</span>}
                    {o.status === 'completed' && <span className="text-emerald-600">Hoàn tất</span>}
                    {o.status === 'cancelled' && <span className="text-red-600">Đã hủy</span>}
                  </td>
                  <td className="p-3">
                    {o.status === 'pending' ? (
                      <button
                        onClick={() => handleCancelOrder(o._id)}
                        className="font-medium text-red-600 hover:underline"
                      >
                        Hủy đơn
                      </button>
                    ) : (
                      <span className="text-gray-500">Xem lại</span>
                    )}
                  </td>
                </tr>
              ))}

              {bookings.length === 0 && orders.length === 0 && (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-gray-400">
                    Bạn chưa có lịch sử đặt bàn hay gọi món nào.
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