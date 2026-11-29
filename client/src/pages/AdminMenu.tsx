import { useEffect, useState, type FormEvent } from 'react';
import { useSelector } from 'react-redux';
import { Navigate } from 'react-router-dom';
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
      image: form.image || 'https://placehold.co/600x400/18181b/f59e0b?text=Mon+An',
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
    window.scrollTo({ top: 0, behavior: 'smooth' });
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
    <div className="max-w-6xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold text-white mb-8">Quản Lý Thực Đơn</h1>

      <form
        onSubmit={handleSubmit}
        className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 mb-10 space-y-4"
      >
        <h2 className="text-lg font-semibold text-amber-500">
          {editingId ? 'Chỉnh sửa món ăn' : 'Thêm món ăn mới'}
        </h2>

        {message && (
          <div className="bg-amber-500/10 border border-amber-500 text-amber-400 text-sm p-3 rounded-lg">
            {message}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <input
            type="text"
            required
            placeholder="Tên món ăn"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="bg-zinc-950 border border-zinc-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-amber-500"
          />

          <input
            type="number"
            required
            min={0}
            placeholder="Giá (VNĐ)"
            value={form.price}
            onChange={(e) => setForm({ ...form, price: e.target.value })}
            className="bg-zinc-950 border border-zinc-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-amber-500"
          />

          <select
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            className="bg-zinc-950 border border-zinc-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-amber-500"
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
            className="bg-zinc-950 border border-zinc-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-amber-500"
          />

          <input
            type="text"
            placeholder="Mô tả ngắn"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="bg-zinc-950 border border-zinc-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-amber-500"
          />
        </div>

        <div className="flex items-center justify-between pt-2">
          <label className="flex items-center gap-2 text-sm text-zinc-300 cursor-pointer">
            <input
              type="checkbox"
              checked={form.isAvailable}
              onChange={(e) => setForm({ ...form, isAvailable: e.target.checked })}
              className="accent-amber-500 w-4 h-4"
            />
            Đang còn món
          </label>

          <div className="flex gap-3">
            {editingId && (
              <button
                type="button"
                onClick={() => {
                  setEditingId(null);
                  setForm(EMPTY_FORM);
                }}
                className="bg-zinc-800 hover:bg-zinc-700 text-zinc-200 px-4 py-2 rounded-lg transition cursor-pointer"
              >
                Hủy sửa
              </button>
            )}
            <button
              type="submit"
              className="bg-amber-500 hover:bg-amber-600 text-zinc-950 font-semibold px-6 py-2 rounded-lg transition cursor-pointer"
            >
              {editingId ? 'Lưu thay đổi' : 'Thêm món'}
            </button>
          </div>
        </div>
      </form>

      <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-zinc-950 text-zinc-400 border-b border-zinc-800">
            <tr>
              <th className="p-4">Món ăn</th>
              <th className="p-4">Danh mục</th>
              <th className="p-4">Giá</th>
              <th className="p-4">Trạng thái</th>
              <th className="p-4 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800">
            {items.map((item) => (
              <tr key={item._id} className="hover:bg-zinc-800/40">
                <td className="p-4 flex items-center gap-3">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-12 h-12 rounded-lg object-cover"
                  />
                  <span className="font-medium text-white">{item.name}</span>
                </td>
                <td className="p-4 text-zinc-300">{item.category}</td>
                <td className="p-4 text-amber-400 font-semibold">
                  {item.price.toLocaleString('vi-VN')} đ
                </td>
                <td className="p-4">
                  <span
                    className={`text-xs px-2.5 py-1 rounded-full ${
                      item.isAvailable
                        ? 'bg-emerald-500/10 text-emerald-400'
                        : 'bg-red-500/10 text-red-400'
                    }`}
                  >
                    {item.isAvailable ? 'Còn món' : 'Hết món'}
                  </span>
                </td>
                <td className="p-4 text-right space-x-2">
                  <button
                    onClick={() => handleEdit(item)}
                    className="bg-zinc-800 hover:bg-amber-500 hover:text-zinc-950 text-zinc-200 px-3 py-1.5 rounded-lg transition cursor-pointer"
                  >
                    Sửa
                  </button>
                  <button
                    onClick={() => handleDelete(item._id)}
                    className="bg-zinc-800 hover:bg-red-600 text-zinc-200 px-3 py-1.5 rounded-lg transition cursor-pointer"
                  >
                    Xóa
                  </button>
                </td>
              </tr>
            ))}
            {items.length === 0 && (
              <tr>
                <td colSpan={5} className="p-8 text-center text-zinc-400">
                  Chưa có món ăn nào trong thực đơn.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}