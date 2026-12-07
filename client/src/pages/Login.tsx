import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { ArrowLeft, ArrowRight, UtensilsCrossed } from 'lucide-react';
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
  const location = useLocation();
  const requestedPath =
    typeof location.state?.from === 'string' &&
    location.state.from.startsWith('/') &&
    !location.state.from.startsWith('//')
      ? location.state.from
      : '/';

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
        navigate(requestedPath);
      } else {
        const res = await api.post('/auth/login', { email, password });
        dispatch(setCredentials(res.data));

        const role = res.data.user.role;
        if (role === 'admin') navigate('/admin/menu');
        else if (role === 'staff') navigate('/staff');
        else navigate(requestedPath);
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
    <div className="flex min-h-[calc(100vh-4.5rem)] items-center justify-center px-4 py-10">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-[2rem] border border-stone-200 bg-white shadow-xl shadow-stone-900/5 md:grid-cols-2">
        <div className="relative isolate flex min-h-64 flex-col justify-between overflow-hidden bg-stone-900 p-8 text-white sm:p-10">
          <div className="absolute inset-0 -z-10 opacity-25">
            <img src="https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1000&q=80" alt="" className="h-full w-full object-cover" />
          </div>
          <div className="absolute inset-0 -z-10 bg-gradient-to-br from-stone-950/90 via-stone-950/80 to-orange-950/50" />
          <Link to="/" className="flex w-fit items-center gap-2 text-sm font-medium text-stone-300 transition hover:text-white"><ArrowLeft size={15} /> Trang chủ</Link>
          <div className="my-auto space-y-5 py-10">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-300 text-stone-950"><UtensilsCrossed size={22} /></span>
            <h2 className="font-serif text-3xl font-semibold tracking-tight sm:text-4xl">PTIT Bistro</h2>
            <p className="max-w-sm text-sm leading-7 text-stone-200">
              {isRegister
                ? 'Tạo tài khoản mới để đặt bàn trước và nhận ưu đãi dành riêng cho thành viên.'
                : 'Đăng nhập để đặt bàn, tích điểm và theo dõi trạng thái món ăn theo thời gian thực.'}
            </p>
          </div>
          <p className="text-xs tracking-wide text-stone-400">
            NHỮNG KHOẢNH KHẮC NGON LÀNH, BẮT ĐẦU TỪ ĐÂY
          </p>
        </div>

        <div className="p-7 sm:p-10 lg:p-12">
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-orange-800">{isRegister ? 'Chào mừng bạn' : 'Rất vui được gặp lại'}</p>
          <h2 className="mb-2 font-serif text-3xl font-semibold text-stone-900">
            {isRegister ? 'Tạo tài khoản' : 'Đăng nhập'}
          </h2>
          <p className="mb-7 text-sm text-stone-500">{isRegister ? 'Đăng ký để trải nghiệm trọn vẹn hơn.' : 'Đăng nhập để tiếp tục hành trình vị giác.'}</p>

          {error && (
            <div className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {isRegister && (
              <div>
                <label className="mb-1.5 block text-sm font-medium text-stone-700">
                  Họ và tên:
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-3 text-sm text-stone-900 outline-none transition focus:border-orange-800 focus:bg-white focus:ring-4 focus:ring-orange-900/5"
                  placeholder="Nguyễn Văn A"
                />
              </div>
            )}
            <div>
              <label className="mb-1.5 block text-sm font-medium text-stone-700">
                Email:
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-3 text-sm text-stone-900 outline-none transition focus:border-orange-800 focus:bg-white focus:ring-4 focus:ring-orange-900/5"
                placeholder="email@gmail.com"
              />
            </div>
            {isRegister && (
              <div>
                <label className="mb-1.5 block text-sm font-medium text-stone-700">
                  Số điện thoại:
                </label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-3 text-sm text-stone-900 outline-none transition focus:border-orange-800 focus:bg-white focus:ring-4 focus:ring-orange-900/5"
                  placeholder="0912345678"
                />
              </div>
            )}
            <div>
              <label className="mb-1.5 block text-sm font-medium text-stone-700">
                Mật khẩu:
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-3 text-sm text-stone-900 outline-none transition focus:border-orange-800 focus:bg-white focus:ring-4 focus:ring-orange-900/5"
                placeholder="Ít nhất 6 ký tự"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-full bg-stone-900 py-3.5 font-semibold text-white transition hover:bg-orange-900 disabled:opacity-50"
            >
              {loading ? 'Đang xử lý...' : isRegister ? 'Tạo tài khoản' : 'Đăng nhập'}
              {!loading && <ArrowRight size={16} />}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-stone-500">
            {isRegister ? 'Đã có tài khoản?' : 'Chưa có tài khoản?'}
            {' '}
            <Link
              to={isRegister ? '/login' : '/register'}
              className="font-semibold text-orange-900 hover:underline"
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