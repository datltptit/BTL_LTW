import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import api from '../services/api';
import { setCredentials } from '../store/authSlice';

type Mode = 'login' | 'register';

interface LoginProps {
  mode?: Mode;
}

export default function Login({ mode: propMode = 'login' }: LoginProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState<Mode>(propMode);

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const toggleMode = () => {
    setError('');
    setMode(mode === 'login' ? 'register' : 'login');
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (mode === 'register') {
        const res = await api.post('/auth/register', { name, email, phone, password });
        dispatch(setCredentials(res.data));
        navigate('/');
      } else {
        const res = await api.post('/auth/login', { email, password });
        dispatch(setCredentials(res.data));

        const role = res.data.user.role;
        if (role === 'admin') navigate('/admin/menu');
        else if (role === 'staff') navigate('/staff');
        else navigate('/');
      }
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Có lỗi xảy ra';
      setError(
        (err as any)?.response?.data?.message ||
          message ||
          (mode === 'register' ? 'Đăng ký thất bại' : 'Đăng nhập thất bại')
      );
    } finally {
      setLoading(false);
    }
  };

  const isRegister = mode === 'register';

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-3xl bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden grid grid-cols-1 md:grid-cols-5">
        <div className="md:col-span-2 bg-red-700 text-white p-8 flex flex-col justify-between text-center">
          <div className="my-auto space-y-4">
            <h2 className="text-2xl font-bold tracking-wide">PTIT BISTRO</h2>
            <p className="text-sm text-red-100 leading-relaxed">
              {isRegister
                ? 'Tạo tài khoản mới để đặt bàn trước và nhận ưu đãi dành riêng cho thành viên.'
                : 'Đăng nhập để đặt bàn, tích điểm và theo dõi trạng thái món ăn theo thời gian thực.'}
            </p>
          </div>
          <p className="text-xs text-red-200 mt-8">
            Bảo mật: JWT + bcrypt
          </p>
        </div>

        <div className="md:col-span-3 p-8 md:p-10">
          <h2 className="text-2xl font-bold text-slate-900 mb-6">
            {isRegister ? 'ĐĂNG KÝ TÀI KHOẢN' : 'ĐĂNG NHẬP TÀI KHOẢN'}
          </h2>

          {error && (
            <div className="bg-red-50 border border-red-300 text-red-600 text-sm p-3 rounded-lg mb-4">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {isRegister && (
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Họ và tên:
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-gray-100 border border-gray-300 rounded-lg px-4 py-2.5 text-slate-900 focus:outline-none focus:border-slate-900"
                  placeholder="Nguyễn Văn A"
                />
              </div>
            )}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Email:
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-gray-100 border border-gray-300 rounded-lg px-4 py-2.5 text-slate-900 focus:outline-none focus:border-slate-900"
                placeholder="email@gmail.com"
              />
            </div>
            {isRegister && (
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Số điện thoại:
                </label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full bg-gray-100 border border-gray-300 rounded-lg px-4 py-2.5 text-slate-900 focus:outline-none focus:border-slate-900"
                  placeholder="0912345678"
                />
              </div>
            )}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Mật khẩu:
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-gray-100 border border-gray-300 rounded-lg px-4 py-2.5 text-slate-900 focus:outline-none focus:border-slate-900"
                placeholder="Ít nhất 6 ký tự"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-slate-900 hover:bg-slate-800 text-white font-semibold py-3 rounded-lg transition cursor-pointer disabled:opacity-50"
            >
              {loading ? 'Đang xử lý...' : isRegister ? 'ĐĂNG KÝ' : 'ĐĂNG NHẬP'}
            </button>
          </form>

          <p className="text-center text-sm text-slate-600 mt-6">
            {isRegister ? 'Đã có tài khoản?' : 'Chưa có tài khoản?'}
            {' '}
            <Link
              to={isRegister ? '/login' : '/register'}
              className="text-blue-600 hover:underline font-medium"
              onClick={(e) => {
                e.preventDefault();
                toggleMode();
              }}
            >
              {isRegister ? 'Đăng nhập' : 'Đăng ký ngay'}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}