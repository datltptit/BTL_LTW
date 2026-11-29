import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { type RootState } from '../store/store';
import { logout } from '../store/authSlice';

export default function Navbar() {
  const { user } = useSelector((state: RootState) => state.auth);
  const { items } = useSelector((state: RootState) => state.cart);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  const linkClass = (path: string) =>
    location.pathname === path
      ? 'text-amber-500 font-semibold'
      : 'text-white hover:text-amber-400 transition';

  return (
    <nav className="bg-slate-900 sticky top-0 z-50 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link to="/" className="text-xl font-bold text-amber-500 tracking-wide">
          PTIT BISTRO
        </Link>

        <div className="hidden md:flex items-center gap-8 text-sm">
          <Link to="/" className={linkClass('/')}>
            Trang chủ
          </Link>
          <Link to="/menu" className={linkClass('/menu')}>
            Thực đơn
          </Link>
          <Link to="/booking" className={linkClass('/booking')}>
            Đặt bàn
          </Link>
          <Link to="/my-orders" className={linkClass('/my-orders')}>
            Đơn của tôi
          </Link>
          {(user?.role === 'admin' || user?.role === 'staff') && (
            <Link to="/admin/menu" className={linkClass('/admin/menu')}>
              Quản trị
            </Link>
          )}
        </div>

        <div className="flex items-center gap-3 text-sm">
          <Link
            to="/cart"
            className="bg-red-600 hover:bg-red-700 text-white font-medium px-4 py-2 rounded-lg transition"
          >
            Giỏ ({totalItems})
          </Link>

          {user ? (
            <div className="flex items-center gap-2">
              <span className="border border-slate-400 text-white px-4 py-2 rounded-lg">
                {user.name}
              </span>
              <button
                onClick={handleLogout}
                className="text-slate-300 hover:text-red-400 px-2 py-2 transition cursor-pointer"
              >
                Thoát
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="border border-slate-400 hover:border-white text-white px-4 py-2 rounded-lg transition"
            >
              Đăng nhập
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}