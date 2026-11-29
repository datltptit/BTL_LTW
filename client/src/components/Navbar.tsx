import React, { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { Menu, X, ShoppingBag, LogOut } from 'lucide-react';
import type { RootState } from '../store/store';
import { useAuth } from '../context/AuthContext';

export const Navbar: React.FC = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, logout } = useAuth();
  const cartItems = useSelector((state: RootState) => state.cart.items);
  const totalCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `px-3 py-2 text-sm font-medium transition-colors ${
      isActive ? 'text-amber-500 font-semibold' : 'text-gray-200 hover:text-amber-400'
    }`;

  return (
    <header className="sticky top-0 z-50 bg-[#1e232a] text-white shadow-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6">
        <Link to="/" className="text-lg font-extrabold tracking-wider text-amber-500">
          PTIT BISTRO
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden items-center gap-6 md:flex">
          <NavLink to="/" className={navLinkClass}>Trang chủ</NavLink>
          <NavLink to="/menu" className={navLinkClass}>Thực đơn</NavLink>
          <NavLink to="/booking" className={navLinkClass}>Đặt bàn</NavLink>
          <NavLink to="/my-orders" className={navLinkClass}>Đơn của tôi</NavLink>
        </nav>

        {/* Desktop Right Actions */}
        <div className="hidden items-center gap-3 md:flex">
          <Link
            to="/menu"
            className="flex items-center gap-1.5 rounded-md bg-red-700 px-4 py-2 text-sm font-semibold text-white hover:bg-red-600 transition"
          >
            <ShoppingBag className="h-4 w-4" />
            <span>Giỏ ({totalCount})</span>
          </Link>

          {user ? (
            <div className="flex items-center gap-2">
              <span className="rounded-md border border-gray-500 bg-gray-800 px-4 py-2 text-sm font-medium text-gray-100">
                {user.name}
              </span>
              <button
                onClick={logout}
                title="Đăng xuất"
                className="rounded-md border border-gray-600 p-2 text-gray-300 hover:bg-gray-700 hover:text-white transition"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="rounded-md border border-gray-500 bg-gray-800 px-4 py-2 text-sm font-medium text-gray-100 hover:bg-gray-700 transition"
            >
              Đăng nhập
            </Link>
          )}
        </div>

        {/* Mobile Hamburger */}
        <div className="flex items-center gap-2 md:hidden">
          <Link to="/menu" className="rounded bg-red-700 px-3 py-1.5 text-xs font-semibold">
            Giỏ ({totalCount})
          </Link>
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="rounded p-1.5 text-gray-300 hover:bg-gray-700"
            aria-label="Mở menu"
          >
            {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown */}
      {mobileOpen && (
        <div className="flex flex-col space-y-2 border-t border-gray-700 bg-[#1e232a] px-4 py-3 md:hidden">
          <NavLink to="/" onClick={() => setMobileOpen(false)} className={navLinkClass}>Trang chủ</NavLink>
          <NavLink to="/menu" onClick={() => setMobileOpen(false)} className={navLinkClass}>Thực đơn</NavLink>
          <NavLink to="/booking" onClick={() => setMobileOpen(false)} className={navLinkClass}>Đặt bàn</NavLink>
          <NavLink to="/my-orders" onClick={() => setMobileOpen(false)} className={navLinkClass}>Đơn của tôi</NavLink>
          {user ? (
            <button
              onClick={() => {
                logout();
                setMobileOpen(false);
              }}
              className="mt-2 rounded border border-gray-600 py-2 text-center text-sm font-medium text-red-400"
            >
              Đăng xuất ({user.name})
            </button>
          ) : (
            <Link
              to="/login"
              onClick={() => setMobileOpen(false)}
              className="mt-2 rounded border border-gray-600 py-2 text-center text-sm font-medium"
            >
              Đăng nhập
            </Link>
          )}
        </div>
      )}
    </header>
  );
};