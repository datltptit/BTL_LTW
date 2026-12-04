import { Routes, Route, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Menu from './pages/Menu';
import Cart from './pages/Cart';
import Login from './pages/Login';
import AdminMenu from './pages/AdminMenu';
import { BookingPage } from './pages/BookingPage';
import { MyOrdersPage } from './pages/MyOrdersPage';
import { Footer } from './components/Footer';

export default function App() {
  const location = useLocation();
  const isAdminPage = location.pathname.startsWith('/admin');

  return (
    <AuthProvider>
      <div className="flex min-h-screen flex-col bg-stone-50 text-slate-900">
        {!isAdminPage && <Navbar />}
        <main className="flex-1">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/menu" element={<Menu />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/booking" element={<BookingPage />} />
            <Route path="/my-orders" element={<MyOrdersPage />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Login mode="register" />} />
            <Route path="/admin" element={<AdminMenu />} />
            <Route path="/admin/menu" element={<AdminMenu />} />
          </Routes>
        </main>
        {!isAdminPage && <Footer />}
      </div>
    </AuthProvider>
  );
}