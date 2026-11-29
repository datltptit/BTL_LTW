import { Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { type RootState } from '../store/store';
import { logout } from '../store/authSlice';

export default function Navbar() {
  const { user } = useSelector((state: RootState) => state.auth);
  const { items } = useSelector((state: RootState) => state.cart);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  return (
    <nav className="bg-zinc-900 border-b border-zinc-800 sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link to="/" className="text-xl font-bold text-amber-500 tracking-wide">
          NHÀ HÀNG PTIT
        </Link>

        <div className="flex items-center gap-6 text-sm font-medium text-zinc-200">
          <Link to="/" className="hover:text-amber-400 transition">
            Trang chủ
          </Link>
          <Link to="/menu" className="hover:text-amber-400 transition">
            Thực đơn
          </Link>
          <Link to="/cart" className="hover:text-amber-400 transition">
            Giỏ hàng ({totalItems})
          </Link>

          {(user?.role === 'admin' || user?.role === 'staff') && (
            <Link to="/admin/menu" className="hover:text-amber-400 transition">
              Quản lý món
            </Link>
          )}

          {user ? (
            <div className="flex items-center gap-4">
              <span className="text-amber-400">
                Xin chào, {user.name} ({user.role})
              </span>
              <button
                onClick={handleLogout}
                className="bg-zinc-800 hover:bg-red-600 text-white px-3 py-1.5 rounded-lg transition cursor-pointer"
              >
                Đăng xuất
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <Link
                to="/login"
                className="hover:text-amber-400 transition px-3 py-1.5"
              >
                Đăng nhập
              </Link>
              <Link
                to="/register"
                className="bg-amber-500 hover:bg-amber-600 text-zinc-950 font-semibold px-4 py-1.5 rounded-lg transition"
              >
                Đăng ký
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}