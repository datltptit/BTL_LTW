import React from 'react';
import { Provider } from 'react-redux';
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import { store } from './store/store';
import { AuthProvider } from './context/AuthContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { HomePage } from './pages/HomePage';
import { MenuPage } from './pages/MenuPage';
import { BookingPage } from './pages/BookingPage';
import { MyOrdersPage } from './pages/MyOrdersPage';

const LoginPlaceholder: React.FC = () => (
  <div className="mx-auto my-16 max-w-md rounded-xl border bg-white p-8 text-center shadow-sm">
    <h2 className="text-xl font-bold text-gray-800">Đăng nhập PTIT Bistro</h2>
    <p className="mt-2 text-sm text-gray-500">
      Giao diện Đăng nhập / Đăng ký (Thành viên 1) sẽ được tích hợp tại đường dẫn này.
    </p>
    <Link to="/" className="mt-6 inline-block rounded-lg bg-red-700 px-5 py-2.5 text-sm font-semibold text-white">
      Quay về Trang chủ
    </Link>
  </div>
);

export function App() {
  return (
    <AuthProvider>
      <Provider store={store}>
        <BrowserRouter>
          <div className="flex min-h-screen flex-col justify-between bg-gray-50">
            <div>
              <Navbar />
              <main>
                <Routes>
                  {/* 4 màn hình chính của Thành viên 2 */}
                  <Route path="/" element={<HomePage />} />
                  <Route path="/menu" element={<MenuPage />} />
                  <Route path="/booking" element={<BookingPage />} />
                  <Route path="/my-orders" element={<MyOrdersPage />} />

                  {/* Điểm nối màn hình Auth / 404 */}
                  <Route path="/login" element={<LoginPlaceholder />} />
                  <Route
                    path="*"
                    element={
                      <div className="py-20 text-center">
                        <h1 className="text-3xl font-bold text-gray-800">404 — Không tìm thấy trang</h1>
                        <Link to="/" className="mt-4 inline-block text-red-700 underline">
                          Về trang chủ
                        </Link>
                      </div>
                    }
                  />
                </Routes>
              </main>
            </div>
            <Footer />
          </div>
        </BrowserRouter>
      </Provider>
    </AuthProvider>
  );
}

export default App;