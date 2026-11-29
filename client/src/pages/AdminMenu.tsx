import { useEffect, useState, type FormEvent } from 'react';
import { useSelector } from 'react-redux';
import { Link, Navigate } from 'react-router-dom';
import { type RootState } from '../store/store';
import api from '../services/api';

interface MenuItem {
  _id: string;
  name: string;
  description: string;
  price: number;
  image: string;
  category: string;
  isAvailable: boolean;
}

const CATEGORIES = ['Khai vị', 'Món chính', 'Món lẩu', 'Đồ uống', 'Tráng miệng'];

const EMPTY_FORM = {
  name: '',
  price: '',
  category: 'Món chính',
  image: '',
  description: '',
  isAvailable: true,
};

export default function AdminMenu() {
  const { user } = useSelector((state: RootState) => state.auth);
  const [items, setItems] = useState<MenuItem[]>([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [message, setMessage] = useState('');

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

  useEffect(() => {
    fetchMenu();
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setMessage('');
    const payload = {
      name: form.name,
      price: Number(form.price),
      category: form.category,
      image: form.image || 'https://placehold.co/600x400/e2e8f0/1e293b?text=Mon+An',
      description: form.description,
      isAvailable: form.isAvailable,
    };

    try {
      if (editingId) {
        await api.put(`/menu/${editingId}`, payload);
        setMessage('Cập nhật món ăn thành công!');
      } else {
        await api.post('/menu', payload);
        setMessage('Thêm món ăn mới thành công!');
      }
      setForm(EMPTY_FORM);
      setEditingId(null);
      setShowForm(false);
      fetchMenu();
    } catch (err: any) {
      setMessage(err.response?.data?.message || 'Có lỗi xảy ra');
    }
  };

  const handleEdit = (item: MenuItem) => {
    setEditingId(item._id);
    setForm({
      name: item.name,
      price: String(item.price),
      category: item.category,
      image: item.image,
      description: item.description || '',
      isAvailable: item.isAvailable,
    });
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Bạn có chắc muốn xóa món này?')) return;
    try {
      await api.delete(`/menu/${id}`);
      fetchMenu();
    } catch (err) {
      console.error('Lỗi xóa món:', err);
    }
  };

  return (
    <div className="min-h-screen flex bg-gray-50">
      <aside className="w-60 bg-slate-900 text-slate-300 flex-shrink-0 hidden md:flex flex-col p-6">
        <h2 className="text-red-500 font-bold text-lg tracking-wider mb-8 text-center">
          ADMIN PANEL
        </h2>
        <nav className="space-y-4 text-sm">
          <div className="text-slate-400 px-3 py-2">• Thống kê tổng quan</div>
          <Link
            to="/admin/menu"
            className="block text-white font-semibold bg-slate-800 px-3 py-2 rounded-lg"
          >
            • Quản lý Thực đơn
          </Link>
          <Link
            to="/admin/tables"
            className="block hover:text-white px-3 py-2 transition"
          >
            • Quản lý Bàn ăn
          </Link>
          <div className="text-slate-400 px-3 py-2">• Quản lý Tài khoản</div>
          <Link
            to="/"
            className="block hover:text-amber-400 px-3 py-2 pt-6 border-t border-slate-800 transition"
          >
            • Về trang chủ
          </Link>
        </nav>
      </aside>

      <main className="flex-1 p-6 md:p-8 space-y-6 overflow-x-hidden">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white border-2 border-emerald-600 rounded-xl p-5 shadow-sm">
            <p className="text-xs text-slate-500 mb-2">Doanh thu tháng</p>
            <p className="text-xl font-bold text-emerald-700">128.500.000đ</p>
          </div>
          <div className="bg-white border-2 border-blue-600 rounded-xl p-5 shadow-sm">
            <p className="text-xs text-slate-500 mb-2">Tổng đơn hàng</p>
            <p className="text-xl font-bold text-blue-700">342 đơn</p>
          </div>
          <div className="bg-white border-2 border-amber-500 rounded-xl p-5 shadow-sm">
            <p className="text-xs text-slate-500 mb-2">Lượt đặt bàn</p>
            <p className="text-xl font-bold text-amber-600">156 lượt</p>
          </div>
          <div className="bg-white border-2 border-red-600 rounded-xl p-5 shadow-sm">
            <p className="text-xs text-slate-500 mb-2">Tổng món ăn</p>
            <p className="text-xl font-bold text-red-600">{items.length} món</p>
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <h1 className="text-lg font-bold text-slate-900">
              QUẢN LÝ THỰC ĐƠN (CRUD: GET / POST / PUT / DELETE)
            </h1>
            <button
              onClick={() => {
                setEditingId(null);
                setForm(EMPTY_FORM);
                setShowForm(!showForm);
              }}
              className="bg-red-700 hover:bg-red-800 text-white text-sm font-semibold px-5 py-2.5 rounded-lg transition cursor-pointer"
            >
              {showForm ? 'Đóng Form' : '+ Thêm món mới'}
            </button>
          </div>

          {message && (
            <div className="bg-emerald-50 border border-emerald-400 text-emerald-700 text-sm p-3 rounded-lg">
              {message}
            </div>
          )}

          {showForm && (
            <form
              onSubmit={handleSubmit}
              className="bg-gray-50 border border-gray-200 rounded-xl p-5 space-y-4"
            >
              <h3 className="font-semibold text-slate-800">
                {editingId ? 'Chỉnh sửa món ăn' : 'Thêm món ăn mới'}
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <input
                  type="text"
                  required
                  placeholder="Tên món ăn"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="bg-white border border-gray-300 rounded-lg px-4 py-2 text-sm text-slate-900"
                />
                <input
                  type="number"
                  required
                  min={0}
                  placeholder="Giá bán (VNĐ)"
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                  className="bg-white border border-gray-300 rounded-lg px-4 py-2 text-sm text-slate-900"
                />
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="bg-white border border-gray-300 rounded-lg px-4 py-2 text-sm text-slate-900"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input
                  type="text"
                  placeholder="Link ảnh món ăn (để trống dùng ảnh mặc định)"
                  value={form.image}
                  onChange={(e) => setForm({ ...form, image: e.target.value })}
                  className="bg-white border border-gray-300 rounded-lg px-4 py-2 text-sm text-slate-900"
                />
                <input
                  type="text"
                  placeholder="Mô tả ngắn"
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  className="bg-white border border-gray-300 rounded-lg px-4 py-2 text-sm text-slate-900"
                />
              </div>
              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isAvailable}
                    onChange={(e) =>
                      setForm({ ...form, isAvailable: e.target.checked })
                    }
                    className="accent-red-700 w-4 h-4"
                  />
                  Còn món
                </label>
                <button
                  type="submit"
                  className="bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold px-6 py-2 rounded-lg transition cursor-pointer"
                >
                  {editingId ? 'Lưu thay đổi' : 'Thêm món'}
                </button>
              </div>
            </form>
          )}

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-100 text-slate-700 rounded-lg">
                <tr>
                  <th className="p-3.5 rounded-l-lg">Tên món</th>
                  <th className="p-3.5">Danh mục</th>
                  <th className="p-3.5">Giá bán</th>
                  <th className="p-3.5">Trạng thái</th>
                  <th className="p-3.5 rounded-r-lg text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {items.map((item) => (
                  <tr key={item._id} className="hover:bg-gray-50">
                    <td className="p-3.5 font-medium text-slate-900">
                      {item.name}
                    </td>
                    <td className="p-3.5 text-slate-600">{item.category}</td>
                    <td className="p-3.5 font-medium text-slate-900">
                      {item.price.toLocaleString('vi-VN')}đ
                    </td>
                    <td className="p-3.5">
                      <span
                        className={
                          item.isAvailable
                            ? 'text-emerald-600 font-medium'
                            : 'text-red-600 font-medium'
                        }
                      >
                        {item.isAvailable ? 'Còn món' : 'Hết món'}
                      </span>
                    </td>
                    <td className="p-3.5 text-right space-x-3">
                      <button
                        onClick={() => handleEdit(item)}
                        className="text-blue-600 hover:underline cursor-pointer"
                      >
                        [Sửa]
                      </button>
                      <button
                        onClick={() => handleDelete(item._id)}
                        className="text-blue-600 hover:text-red-600 hover:underline cursor-pointer"
                      >
                        [Xóa]
                      </button>
                    </td>
                  </tr>
                ))}
                {items.length === 0 && (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-slate-400">
                      Chưa có món ăn nào. Bấm "+ Thêm món mới" để tạo.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}