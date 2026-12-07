import { useEffect, useState, type FormEvent } from 'react';
import { useSelector } from 'react-redux';
import { Link, Navigate, useLocation } from 'react-router-dom';
import {
  CalendarDays,
  ClipboardList,
  Package,
  Pencil,
  Plus,
  Trash2,
  Utensils,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { type RootState } from '../store/store';
import api from '../services/api';

interface MenuItem {
  _id: string;
  name: string;
  price: number;
  image: string;
  category: string;
  isAvailable: boolean;
}

interface Booking {
  _id: string;
  bookingCode: string;
  customerName: string;
  customerPhone: string;
  date: string;
  timeSlot: string;
  guestCount: number;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
  tableId?: { tableNumber: string };
}

const EMPTY_FORM = {
  name: '',
  price: '',
  category: 'Món chính',
  image: '',
  isAvailable: true,
};

export default function AdminMenu() {
  const { user } = useSelector((state: RootState) => state.auth);
  const [items, setItems] = useState<MenuItem[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingActionId, setBookingActionId] = useState<string | null>(null);
  const [bookingError, setBookingError] = useState('');
  const [bookingNotice, setBookingNotice] = useState('');
  const location = useLocation();

  if (!user || (user.role !== 'admin' && user.role !== 'staff')) {
    return <Navigate to="/menu" replace />;
  }

  const fetchMenu = async () => {
    try {
      const res = await api.get('/menu');
      setItems(res.data);
    } catch (err) {
      console.error('Lỗi tải thực đơn:', err);
    }
  };

  const fetchBookings = async () => {
    setBookingLoading(true);
    setBookingError('');
    try {
      const res = await api.get('/bookings/admin');
      setBookings(res.data?.data || []);
    } catch (err) {
      console.error('Lỗi tải lịch đặt bàn:', err);
      setBookingError('Không thể tải lịch đặt bàn. Vui lòng thử lại.');
    } finally {
      setBookingLoading(false);
    }
  };

  useEffect(() => {
    fetchMenu();
    fetchBookings();
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const payload = {
      name: form.name,
      price: Number(form.price),
      category: form.category,
      image: form.image || 'https://placehold.co/600x400/e2e8f0/1e293b?text=Mon+An',
      isAvailable: form.isAvailable,
    };

    setLoading(true);
    try {
      if (editingId) {
        await api.put(`/menu/${editingId}`, payload);
      } else {
        await api.post('/menu', payload);
      }
      setForm(EMPTY_FORM);
      setEditingId(null);
      setShowForm(false);
      fetchMenu();
    } catch (err) {
      console.error('Lỗi lưu món:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (item: MenuItem) => {
    setEditingId(item._id);
    setForm({
      name: item.name,
      price: String(item.price),
      category: item.category,
      image: item.image,
      isAvailable: item.isAvailable,
    });
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Bạn có chắc muốn xóa món này?')) return;
    setLoading(true);
    try {
      await api.delete(`/menu/${id}`);
      fetchMenu();
    } catch (err) {
      console.error('Lỗi xóa món:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCancelNoShow = async (bookingId: string) => {
    if (!window.confirm('Xác nhận khách không đến? Lịch đặt bàn và các đơn gọi món đang chờ được liên kết sẽ bị hủy.')) return;

    setBookingActionId(bookingId);
    setBookingError('');
    setBookingNotice('');
    try {
      const res = await api.patch(`/bookings/admin/${bookingId}/cancel`);
      const cancelledOrders = res.data?.data?.cancelledOrders || 0;
      setBookingNotice(
        cancelledOrders
          ? `Đã hủy lịch đặt bàn và ${cancelledOrders} đơn gọi món đang chờ.`
          : 'Đã hủy lịch đặt bàn. Không có đơn gọi món đang chờ được liên kết.'
      );
      await fetchBookings();
    } catch (err) {
      console.error('Lỗi hủy lịch đặt bàn:', err);
      setBookingError('Không thể hủy lịch đặt bàn. Vui lòng thử lại.');
    } finally {
      setBookingActionId(null);
    }
  };

  return (
    <div className="min-h-screen bg-[#f7f5f0] text-stone-900">
      <header className="sticky top-0 z-40 flex h-16 items-center justify-between border-b border-stone-200 bg-white px-4 shadow-sm md:hidden">
        <Link to="/" className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-stone-900 text-amber-300"><UtensilsCrossed size={18} /></span>
          <span className="text-sm font-extrabold tracking-[0.12em]">PTIT BISTRO</span>
        </Link>
        <div className="flex items-center gap-2 text-right">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-amber-100 text-xs font-bold text-amber-900">{user.name.charAt(0).toUpperCase()}</span>
          <span className="max-w-28 truncate text-xs font-semibold text-stone-700">{user.name}</span>
        </div>
      </header>

      <aside className="fixed inset-y-0 left-0 z-50 hidden w-64 flex-col bg-stone-950 text-stone-300 md:flex">
        <div className="flex items-center gap-3 border-b border-white/10 px-6 py-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-amber-300 text-stone-950">
            <UtensilsCrossed size={19} />
          </div>
          <div>
            <span className="block text-sm font-extrabold tracking-[0.12em] text-white">PTIT BISTRO</span>
            <span className="mt-0.5 block text-[10px] font-medium tracking-[0.16em] text-stone-500">QUẢN TRỊ NHÀ HÀNG</span>
          </div>
        </div>
            <svg className="hidden" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
            </svg>
        <nav className="flex-1 space-y-2 px-4 py-7">
          <div className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-stone-500">
            Không gian làm việc
          </div>
          <Link
            to="/admin/menu"
            className={`flex items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-medium transition ${
              location.pathname === '/admin/menu'
                ? 'bg-amber-300 text-stone-950 shadow-sm shadow-amber-300/20'
                : 'text-stone-400 hover:bg-white/5 hover:text-white'
            }`}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
            </svg>
            Quản lý Thực đơn
          </Link>
          <Link
            to="/admin/tables"
            className="flex items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-medium text-stone-400 transition hover:bg-white/5 hover:text-white"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
            </svg>
            Quản lý Bàn ăn
          </Link>
          <div className="mb-3 mt-8 px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-stone-500">Điều hướng</div>
            <Link
              to="/"
              className="flex items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-medium text-stone-400 transition hover:bg-white/5 hover:text-white"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m1 0a1 1 0 00-1-1V7a1 1 0 011-1" />
              </svg>
              Về trang chủ
            </Link>
        </nav>

        <div className="border-t border-white/10 p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-stone-800 text-sm font-bold text-amber-300">
              {user?.name?.charAt(0)?.toUpperCase() || 'U'}
            </div>
            <div className="flex flex-col">
              <p className="text-sm font-semibold text-white">{user?.name || 'Admin'}</p>
              <p className="text-xs capitalize text-stone-500">{user?.role || 'staff'}</p>
            </div>
          </div>
        </div>
      </aside>

      <main className="min-h-screen flex-1 px-4 pb-10 pt-5 md:ml-64 md:px-8 md:py-8">
        <div className="mx-auto max-w-7xl">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.18em] text-orange-900">Tổng quan nhà hàng</p>
            <h1 className="font-serif text-3xl font-semibold text-stone-900 sm:text-4xl">Xin chào, {user.name}</h1>
            <p className="mt-2 text-sm text-stone-500">Theo dõi hoạt động và cập nhật thực đơn của bạn.</p>
          </div>
          <div className="hidden items-center gap-2 rounded-full border border-stone-200 bg-white px-4 py-2.5 text-xs font-medium text-stone-600 sm:flex">
            <span className="h-2 w-2 rounded-full bg-emerald-500" /> Hệ thống đang hoạt động
          </div>
        </div>

        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
            <div className="flex items-center justify-between">
              <div>
                <p className="mb-2 text-xs font-semibold text-stone-500">Doanh thu tháng</p>
                <p className="text-2xl font-bold tracking-tight text-stone-900">128.500.000đ</p>
              </div>
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700"><Package size={20} /></span>
            </div>
            <p className="mt-4 border-t border-stone-100 pt-3 text-xs text-stone-400">Tổng quan trong tháng hiện tại</p>
          </div>
          <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
            <div className="flex items-center justify-between">
              <div>
                <p className="mb-2 text-xs font-semibold text-stone-500">Tổng đơn hàng</p>
                <p className="text-2xl font-bold tracking-tight text-stone-900">342 <span className="text-sm font-medium text-stone-500">đơn</span></p>
              </div>
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-50 text-blue-700"><ClipboardList size={20} /></span>
            </div>
            <p className="mt-4 border-t border-stone-100 pt-3 text-xs text-stone-400">Đơn gọi món đã tiếp nhận</p>
          </div>
          <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
            <div className="flex items-center justify-between">
              <div>
                <p className="mb-2 text-xs font-semibold text-stone-500">Lượt đặt bàn</p>
                <p className="text-2xl font-bold tracking-tight text-stone-900">156 <span className="text-sm font-medium text-stone-500">lượt</span></p>
              </div>
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-50 text-amber-800"><CalendarDays size={20} /></span>
            </div>
            <p className="mt-4 border-t border-stone-100 pt-3 text-xs text-stone-400">Lịch hẹn được ghi nhận</p>
          </div>
          <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
            <div className="flex items-center justify-between">
              <div>
                <p className="mb-2 text-xs font-semibold text-stone-500">Tổng món ăn</p>
                <p className="text-2xl font-bold tracking-tight text-stone-900">{items.length} <span className="text-sm font-medium text-stone-500">món</span></p>
              </div>
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-orange-50 text-orange-900"><Utensils size={20} /></span>
            </div>
            <p className="mt-4 border-t border-stone-100 pt-3 text-xs text-stone-400">Món có trong thực đơn</p>
          </div>
        </div>

        <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mb-1 text-[11px] font-bold uppercase tracking-[0.18em] text-orange-900">Danh mục món ăn</p>
            <h2 className="font-serif text-2xl font-semibold text-stone-900 sm:text-3xl">Quản lý thực đơn</h2>
            <p className="mt-1 text-sm text-stone-500">Tạo mới, cập nhật thông tin và tình trạng món ăn.</p>
          </div>
          <button
            onClick={() => {
              setEditingId(null);
              setForm(EMPTY_FORM);
              setShowForm(!showForm);
            }}
            className={`inline-flex w-full items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-semibold transition-all sm:w-auto ${
              showForm ? 'bg-stone-200 text-stone-800 hover:bg-stone-300' : 'bg-stone-900 text-white shadow-sm hover:bg-orange-900'
            }`}
          >
            {showForm ? <><X size={17} /> Đóng biểu mẫu</> : <><Plus size={17} /> Thêm món mới</>}
          </button>
        </div>

        {showForm && (
          <div className="mb-6 rounded-3xl border border-stone-200 bg-white p-5 shadow-sm sm:p-7">
            <div className="mb-5 flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-orange-50 text-orange-900"><Utensils size={18} /></span>
              <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-orange-900">{editingId ? 'Cập nhật món' : 'Thêm vào thực đơn'}</p>
              <h3 className="mt-0.5 font-semibold text-stone-900">
                {editingId ? 'Chỉnh sửa món ăn' : 'Thêm món ăn mới'}
              </h3>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-stone-600">Tên món ăn</label>
                  <input type="text" required placeholder="Ví dụ: Phở bò" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="rounded-xl border border-stone-200 bg-stone-50 px-4 py-3 text-sm text-stone-900 outline-none transition focus:border-orange-800 focus:bg-white focus:ring-4 focus:ring-orange-900/5" />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-stone-600">Giá bán</label>
                  <input type="number" required min={0} placeholder="Ví dụ: 50000" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className="rounded-xl border border-stone-200 bg-stone-50 px-4 py-3 text-sm text-stone-900 outline-none transition focus:border-orange-800 focus:bg-white focus:ring-4 focus:ring-orange-900/5" />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-stone-600">Danh mục</label>
                  <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="cursor-pointer rounded-xl border border-stone-200 bg-stone-50 px-4 py-3 text-sm text-stone-900 outline-none transition focus:border-orange-800 focus:bg-white focus:ring-4 focus:ring-orange-900/5">
                    {['Khai vị', 'Món chính', 'Món lẩu', 'Đồ uống', 'Tráng miệng'].map((cat) => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-stone-600">Đường dẫn hình ảnh</label>
                  <input type="text" placeholder="Bỏ trống sẽ dùng ảnh mặc định" value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} className="rounded-xl border border-stone-200 bg-stone-50 px-4 py-3 text-sm text-stone-900 outline-none transition focus:border-orange-800 focus:bg-white focus:ring-4 focus:ring-orange-900/5" />
                </div>
              </div>

              <div className="flex flex-col gap-4 border-t border-stone-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
                <label className="flex cursor-pointer items-center gap-2 text-sm text-stone-600">
                  <input type="checkbox" checked={form.isAvailable} onChange={(e) => setForm({ ...form, isAvailable: e.target.checked })} className="h-4 w-4 accent-orange-900" />
                  {form.isAvailable ? 'Còn bán' : 'Tạm ngưng bán'}
                </label>
                <button type="submit" disabled={loading} className="rounded-full bg-stone-900 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-orange-900 disabled:cursor-not-allowed disabled:opacity-60">
                  {loading ? 'Đang xử lý...' : editingId ? 'Lưu thay đổi' : 'Thêm món'}
                </button>
              </div>
            </form>
          </div>
        )}

        <div className="overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-sm">
          <div className="flex items-center justify-between gap-4 border-b border-stone-100 px-5 py-4 sm:px-6">
            <div>
              <p className="text-sm font-semibold text-stone-900">Tất cả món ăn</p>
              <p className="mt-0.5 text-xs text-stone-500">Danh sách món hiện có trong hệ thống</p>
            </div>
            <span className="rounded-full bg-stone-100 px-3 py-1 text-xs font-semibold text-stone-600">{items.length} món</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-left">
              <thead className="border-b border-stone-100 bg-stone-50">
                <tr>
                  <th className="px-5 py-4 text-[11px] font-bold uppercase tracking-wide text-stone-500">Món ăn</th>
                  <th className="px-5 py-4 text-[11px] font-bold uppercase tracking-wide text-stone-500">Danh mục</th>
                  <th className="px-5 py-4 text-right text-[11px] font-bold uppercase tracking-wide text-stone-500">Giá</th>
                  <th className="px-5 py-4 text-[11px] font-bold uppercase tracking-wide text-stone-500">Trạng thái</th>
                  <th className="px-5 py-4 text-right text-[11px] font-bold uppercase tracking-wide text-stone-500">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {items.map((item) => (
                  <tr key={item._id} className="group transition-colors hover:bg-stone-50/80">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <img src={item.image} alt={item.name} className="h-12 w-12 rounded-xl bg-stone-100 object-cover ring-1 ring-stone-200" />
                        <span className="font-semibold text-stone-900">{item.name}</span>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-sm text-stone-600">{item.category}</td>
                    <td className="px-5 py-4 text-right text-sm font-semibold text-stone-900">{item.price.toLocaleString('vi-VN')}đ</td>
                    <td className="px-5 py-4">
                      <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${item.isAvailable ? 'bg-emerald-50 text-emerald-700' : 'bg-stone-100 text-stone-500'}`}>
                        <span className={`h-1.5 w-1.5 rounded-full ${item.isAvailable ? 'bg-emerald-500' : 'bg-stone-400'}`} />
                        {item.isAvailable ? 'Còn món' : 'Hết món'}
                      </span>
                    </td>
                    <td className="space-x-2 px-5 py-4 text-right">
                      <button onClick={() => handleEdit(item)} className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-semibold text-stone-600 transition hover:bg-orange-50 hover:text-orange-900"><Pencil size={14} /> Sửa</button>
                      <button onClick={() => handleDelete(item._id)} className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-semibold text-stone-500 transition hover:bg-red-50 hover:text-red-700"><Trash2 size={14} /> Xóa</button>
                    </td>
                  </tr>
                ))}
                {items.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-5 py-16 text-center">
                      <div className="flex flex-col items-center gap-3 text-stone-400">
                        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-stone-100 text-stone-500"><Utensils size={20} /></span>
                        <p className="font-semibold text-stone-700">Chưa có món ăn nào</p>
                        <p className="text-xs">Bấm “Thêm món mới” để tạo món đầu tiên.</p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
        <section className="mt-8 overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-100 px-5 py-5 sm:px-6">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-orange-900">Quản lý đặt chỗ</p>
              <h2 className="mt-1 font-serif text-2xl font-semibold text-stone-900">Lịch đặt bàn đang hoạt động</h2>
              <p className="mt-1 text-sm text-stone-500">Hủy lịch và đơn gọi món đang chờ được liên kết khi khách không đến.</p>
            </div>
            <span className="rounded-full bg-stone-100 px-3 py-1 text-xs font-semibold text-stone-600">
              {bookings.length} lịch
            </span>
          </div>
          {bookingError && (
            <p className="border-b border-red-100 bg-red-50 px-5 py-3 text-sm text-red-700 sm:px-6">
              {bookingError}
            </p>
          )}
          {bookingNotice && (
            <p className="border-b border-emerald-100 bg-emerald-50 px-5 py-3 text-sm text-emerald-700 sm:px-6">
              {bookingNotice}
            </p>
          )}
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left">
              <thead className="border-b border-stone-100 bg-stone-50">
                <tr>
                  <th className="px-5 py-4 text-[11px] font-bold uppercase tracking-wide text-stone-500">Mã đặt bàn</th>
                  <th className="px-5 py-4 text-[11px] font-bold uppercase tracking-wide text-stone-500">Khách hàng</th>
                  <th className="px-5 py-4 text-[11px] font-bold uppercase tracking-wide text-stone-500">Ngày / Giờ</th>
                  <th className="px-5 py-4 text-[11px] font-bold uppercase tracking-wide text-stone-500">Bàn / Số khách</th>
                  <th className="px-5 py-4 text-right text-[11px] font-bold uppercase tracking-wide text-stone-500">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {bookings.map((booking) => (
                  <tr key={booking._id} className="transition-colors hover:bg-stone-50/80">
                    <td className="px-5 py-4 font-semibold text-stone-900">{booking.bookingCode}</td>
                    <td className="px-5 py-4">
                      <p className="font-medium text-stone-900">{booking.customerName}</p>
                      <p className="mt-1 text-xs text-stone-500">{booking.customerPhone}</p>
                    </td>
                    <td className="px-5 py-4 text-sm text-stone-600">
                      {booking.date} · {booking.timeSlot}
                    </td>
                    <td className="px-5 py-4 text-sm text-stone-600">
                      {booking.tableId?.tableNumber || 'Bàn'} · {booking.guestCount} khách
                    </td>
                    <td className="px-5 py-4 text-right">
                      <button
                        onClick={() => handleCancelNoShow(booking._id)}
                        disabled={bookingActionId === booking._id}
                        className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-semibold text-red-700 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <X size={14} />
                        {bookingActionId === booking._id ? 'Đang hủy...' : 'Khách không đến'}
                      </button>
                    </td>
                  </tr>
                ))}
                {!bookingLoading && bookings.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-5 py-12 text-center text-sm text-stone-400">
                      Không có lịch đặt bàn nào đang hoạt động.
                    </td>
                  </tr>
                )}
                {bookingLoading && bookings.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-5 py-12 text-center text-sm text-stone-400">
                      Đang tải lịch đặt bàn...
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
        </div>
      </main>
    </div>
  );
}
