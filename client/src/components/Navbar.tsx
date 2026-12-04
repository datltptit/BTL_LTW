import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { ArrowRight, ShoppingBag, UtensilsCrossed } from 'lucide-react';
import { type RootState } from '../store/store';
import { logout } from '../store/authSlice';

export default function Navbar() {
  const { user } = useSelector((state: RootState) => state.auth);
  const { items } = useSelector((state: RootState) => state.cart);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);

  const handleLogout = () => {
    dispatch(logout());
    setMenuOpen(false);
    navigate('/login');
  };

  const linkClass = (path: string) =>
    `rounded-full px-3 py-2 text-sm font-medium transition ${
      location.pathname === path
        ? 'bg-orange-50 text-orange-800'
        : 'text-stone-600 hover:bg-stone-100 hover:text-stone-950'
    }`;

  return (
    <nav className="sticky top-0 z-50 border-b border-stone-200/80 bg-white/95 shadow-[0_4px_24px_rgba(28,25,23,0.04)] backdrop-blur">
      <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link to="/" className="flex shrink-0 items-center gap-3" onClick={() => setMenuOpen(false)}>
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-stone-900 text-amber-300 shadow-sm">
            <UtensilsCrossed size={20} strokeWidth={1.8} />
          </span>
          <span>
            <span className="block text-[15px] font-extrabold tracking-[0.12em] text-stone-900">PTIT BISTRO</span>
            <span className="hidden text-[10px] font-medium tracking-[0.18em] text-stone-500 sm:block">A TASTE TO REMEMBER</span>
          </span>
        </Link>

        <div className="hidden items-center gap-1 md:flex">
          <Link to="/" className={linkClass('/')}>Trang chủ</Link>
          <Link to="/menu" className={linkClass('/menu')}>Thực đơn</Link>
          <Link to="/booking" className={linkClass('/booking')}>Đặt bàn</Link>
          <Link to="/my-orders" className={linkClass('/my-orders')}>Đơn của tôi</Link>
          {(user?.role === 'admin' || user?.role === 'staff') && <Link to="/admin/menu" className={linkClass('/admin/menu')}>Quản trị</Link>}
        </div>

        <div className="flex items-center gap-2 text-sm">
          <Link
            to="/cart"
            className="relative inline-flex h-10 items-center gap-2 rounded-full bg-stone-900 px-4 font-semibold text-white transition hover:bg-orange-900"
          >
            <ShoppingBag size={16} />
            <span className="hidden sm:inline">Giỏ hàng</span>
            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-amber-300 px-1 text-[11px] font-bold text-stone-900">{totalItems}</span>
          </Link>

          {user ? (
            <div className="hidden items-center gap-2 sm:flex">
              <span className="max-w-28 truncate rounded-full border border-stone-200 px-3 py-2 text-stone-700">
                {user.name}
              </span>
              <button
                onClick={handleLogout}
                className="px-2 py-2 font-medium text-stone-500 transition hover:text-red-700"
              >
                Thoát
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="hidden h-10 items-center gap-1 rounded-full border border-stone-300 px-4 font-semibold text-stone-700 transition hover:border-stone-900 hover:text-stone-950 sm:inline-flex"
            >
              Đăng nhập <ArrowRight size={14} />
            </Link>
          )}
          <button
            type="button"
            aria-label={menuOpen ? 'Đóng menu' : 'Mở menu'}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(!menuOpen)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-stone-200 text-stone-700 md:hidden"
          >
            <span className="text-lg leading-none">{menuOpen ? '×' : '☰'}</span>
          </button>
        </div>
      </div>
      {menuOpen && (
        <div className="border-t border-stone-100 bg-white px-4 pb-4 pt-2 md:hidden">
          <div className="mx-auto flex max-w-7xl flex-col gap-1">
            <Link to="/" onClick={() => setMenuOpen(false)} className={linkClass('/')}>Trang chủ</Link>
            <Link to="/menu" onClick={() => setMenuOpen(false)} className={linkClass('/menu')}>Thực đơn</Link>
            <Link to="/booking" onClick={() => setMenuOpen(false)} className={linkClass('/booking')}>Đặt bàn</Link>
            <Link to="/my-orders" onClick={() => setMenuOpen(false)} className={linkClass('/my-orders')}>Đơn của tôi</Link>
            {(user?.role === 'admin' || user?.role === 'staff') && <Link to="/admin/menu" onClick={() => setMenuOpen(false)} className={linkClass('/admin/menu')}>Quản trị</Link>}
            {user ? (
              <button onClick={handleLogout} className="mt-1 rounded-full px-3 py-2 text-left text-sm font-medium text-red-700 hover:bg-red-50">Đăng xuất · {user.name}</button>
            ) : (
              <Link to="/login" onClick={() => setMenuOpen(false)} className="mt-1 rounded-full px-3 py-2 text-sm font-medium text-stone-700 hover:bg-stone-100">Đăng nhập</Link>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}