import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiRequest } from '../services/api';
import { useAuth } from '../context/AuthContext';

interface TableItem {
  _id: string;
  tableNumber: string;
  capacity: number;
  area: string;
  isBooked: boolean;
}

const TIME_SLOTS = [
  '10:00 - 12:00',
  '12:00 - 14:00',
  '17:00 - 19:00',
  '19:00 - 21:00',
  '21:00 - 22:30',
];

const getTodayString = () => {
  const now = new Date();
  const offset = now.getTimezoneOffset() * 60000;
  return new Date(now.getTime() - offset).toISOString().split('T')[0];
};

// Kiểm tra khung giờ đã trôi qua trong ngày hôm nay chưa
const isSlotPassed = (dateStr: string, slot: string) => {
  const startTime = slot.split('-')[0].trim();
  const target = new Date(`${dateStr}T${startTime}:00+07:00`);
  return target.getTime() <= Date.now();
};

export const BookingPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [date, setDate] = useState(getTodayString());
  const [timeSlot, setTimeSlot] = useState('19:00 - 21:00');
  const [tables, setTables] = useState<TableItem[]>([]);
  const [selectedTable, setSelectedTable] = useState<TableItem | null>(null);

  const [guestCount, setGuestCount] = useState(4);
  const [customerInfo, setCustomerInfo] = useState('');
  const [note, setNote] = useState('');
  const [loadingTables, setLoadingTables] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Tự động điền thông tin khách nếu đã đăng nhập qua AuthContext
  useEffect(() => {
    if (user && !customerInfo) {
      setCustomerInfo(user.phone ? `${user.name} - ${user.phone}` : user.name);
    }
  }, [user]);

  // Tự động tải lại sơ đồ bàn mỗi khi đổi Ngày hoặc Khung giờ
  useEffect(() => {
    setLoadingTables(true);
    setSelectedTable(null);
    const params = new URLSearchParams({ date, timeSlot });

    apiRequest<{ data: TableItem[] }>(`/tables?${params.toString()}`)
      .then((res) => setTables(res.data || []))
      .catch((err) => console.error(err))
      .finally(() => setLoadingTables(false));
  }, [date, timeSlot]);

  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTable) {
      alert('Vui lòng chọn một bàn màu xanh trên sơ đồ!');
      return;
    }
    if (!customerInfo.trim()) {
      alert('Vui lòng nhập Họ tên & SĐT liên hệ!');
      return;
    }

    const parts = customerInfo.split('-').map((s) => s.trim());
    const customerName = parts[0] || customerInfo.trim();
    const customerPhone = parts[1] || '0900000000';

    setSubmitting(true);
    try {
      await apiRequest('/bookings', {
        method: 'POST',
        body: JSON.stringify({
          tableId: selectedTable._id,
          date,
          timeSlot,
          guestCount,
          customerName,
          customerPhone,
          note,
        }),
      });
      alert(`Đặt thành công ${selectedTable.tableNumber} khung giờ ${timeSlot}!`);
      navigate('/my-orders');
    } catch (error: any) {
      alert(error.message || 'Không thể đặt bàn');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
      <header className="mb-8">
        <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-orange-800">Dành riêng cho bạn</p>
        <h1 className="font-serif text-4xl font-semibold text-stone-900 sm:text-5xl">Đặt bàn</h1>
        <p className="mt-3 max-w-xl text-sm leading-6 text-stone-500">Chọn thời gian và vị trí phù hợp. Chúng tôi sẽ chuẩn bị một chỗ ngồi thật thoải mái cho bạn.</p>
      </header>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Cột trái: Sơ đồ bàn trực quan */}
        <div className="rounded-3xl border border-stone-200 bg-white p-5 shadow-sm sm:p-7 lg:col-span-7">
          <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
          <p className="mb-1 text-xs font-bold uppercase tracking-[0.15em] text-orange-800">Chọn chỗ ngồi</p>
          <h2 className="text-xl font-semibold text-stone-900">
            Sơ đồ bàn theo khung giờ ({timeSlot})
          </h2>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-stone-600">
            <div className="flex items-center gap-2">
              <span className="h-3.5 w-3.5 rounded border-2 border-emerald-600 bg-emerald-50" />
              <span>Trống</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="h-3.5 w-3.5 rounded border-2 border-red-500 bg-red-50" />
              <span>Đã đặt</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="h-3.5 w-3.5 rounded border-2 border-orange-700 bg-orange-50" />
              <span>Đang chọn</span>
            </div>
          </div>
          </div>

          {loadingTables ? (
            <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
                <div key={n} className="h-24 animate-pulse rounded-xl bg-gray-100" />
              ))}
            </div>
          ) : (
            <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3">
              {tables.map((table) => {
                const isSelected = selectedTable?._id === table._id;
                let styleClass =
                  'border-emerald-600 bg-emerald-50 text-emerald-950 hover:bg-emerald-100 cursor-pointer hover:shadow-md';

                if (table.isBooked) {
                  styleClass = 'border-red-300 bg-red-50 text-red-900 opacity-70 cursor-not-allowed';
                } else if (isSelected) {
                  styleClass = 'border-orange-800 bg-orange-50 text-orange-950 ring-2 ring-orange-800/20 cursor-pointer shadow-md';
                }

                return (
                  <button
                    key={table._id}
                    type="button"
                    disabled={table.isBooked}
                    onClick={() => setSelectedTable(table)}
                    className={`flex h-24 flex-col items-center justify-center rounded-2xl border-2 p-3 text-center transition ${styleClass}`}
                  >
                    <span className="text-sm font-bold">{table.tableNumber}</span>
                    <span className="mt-1 text-xs">
                      ({table.capacity} ghế{table.area.includes('VIP') ? ' VIP' : ''})
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Cột phải: Form Thông tin đặt bàn */}
        <div className="rounded-3xl border border-stone-200 bg-white p-5 shadow-sm sm:p-7 lg:col-span-5">
          <p className="mb-1 text-xs font-bold uppercase tracking-[0.15em] text-orange-800">Hoàn tất đặt chỗ</p>
          <h2 className="text-xl font-semibold text-stone-900">Thông tin đặt bàn</h2>

          <form onSubmit={handleBookingSubmit} className="mt-4 space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-stone-700">Ngày đặt</label>
              <input
                type="date"
                min={getTodayString()}
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
                className="w-full rounded-xl border border-stone-200 px-3 py-2.5 text-sm outline-none focus:border-orange-800 focus:ring-4 focus:ring-orange-900/5"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-stone-700">Khung giờ</label>
              <select
                value={timeSlot}
                onChange={(e) => setTimeSlot(e.target.value)}
                className="w-full rounded-xl border border-stone-200 px-3 py-2.5 text-sm outline-none focus:border-orange-800 focus:ring-4 focus:ring-orange-900/5"
              >
                {TIME_SLOTS.map((slot) => (
                  <option key={slot} value={slot} disabled={isSlotPassed(date, slot)}>
                    {slot} {isSlotPassed(date, slot) ? '(Đã qua)' : ''}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-stone-700">Số lượng khách</label>
              <input
                type="number"
                min={1}
                max={20}
                value={guestCount}
                onChange={(e) => setGuestCount(Number(e.target.value))}
                required
                className="w-full rounded-xl border border-stone-200 px-3 py-2.5 text-sm outline-none focus:border-orange-800 focus:ring-4 focus:ring-orange-900/5"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-stone-700">Bàn đang chọn</label>
              <input
                type="text"
                readOnly
                value={
                  selectedTable
                    ? `${selectedTable.tableNumber} (${selectedTable.area} - ${selectedTable.capacity} ghế)`
                    : 'Chưa chọn bàn (Bấm vào bàn xanh bên trái)'
                }
                className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2.5 text-sm font-medium text-stone-700"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-stone-700">Họ tên & SĐT</label>
              <input
                type="text"
                placeholder="Nguyễn Văn A - 09xx.xxx.xxx"
                value={customerInfo}
                onChange={(e) => setCustomerInfo(e.target.value)}
                required
                className="w-full rounded-xl border border-stone-200 px-3 py-2.5 text-sm outline-none focus:border-orange-800 focus:ring-4 focus:ring-orange-900/5"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-stone-700">Ghi chú</label>
              <input
                type="text"
                placeholder="Cần ghế trẻ em / Đặt trước món"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                className="w-full rounded-xl border border-stone-200 px-3 py-2.5 text-sm outline-none focus:border-orange-800 focus:ring-4 focus:ring-orange-900/5"
              />
            </div>

            <button
              type="submit"
              disabled={submitting || !selectedTable}
              className="mt-2 w-full rounded-full bg-stone-900 py-3.5 text-sm font-bold text-white transition hover:bg-orange-900 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {submitting ? 'Đang xử lý...' : 'Xác nhận đặt bàn'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};