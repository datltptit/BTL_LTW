import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import api, { formatVND } from '../services/api';
import { addToCart } from '../store/cartSlice';

interface MenuItem {
  _id: string;
  name: string;
  price: number;
  image: string;
  category?: string;
  isAvailable: boolean;
}

export default function Home() {
  const [featured, setFeatured] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const dispatch = useDispatch();

  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        // Giới hạn 4 món ở server để tối biến payload
        const res = await api.get('/menu?limit=4');
        setFeatured(res.data || []);
      } catch (err) {
        console.error('Lỗi tải món nổi bật:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchFeatured();
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-10">
      {/* Hero Banner */}
      <div className="bg-stone-900 text-white rounded-2xl p-8 md:p-12 grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
        <div>
          <h1 className="text-3xl md:text-4xl font-bold leading-snug mb-4">
            HƯƠNG VỊ TINH HOA — ĐẶT BÀN TRONG 30 GIÂY
          </h1>
          <p className="text-stone-300 mb-8">
            Khám phá thực đơn đặc sắc, chọn vị trí bàn yêu thích và gọi món trực tuyến nhanh chóng.
          </p>
          <div className="flex flex-wrap gap-4">
            <Link
              to="/booking"
              className="bg-red-600 hover:bg-red-700 text-white font-semibold px-6 py-3 rounded-lg transition"
            >
              Đặt bàn ngay
            </Link>
            <Link
              to="/menu"
              className="border border-white hover:bg-white hover:text-stone-900 text-white font-semibold px-6 py-3 rounded-lg transition"
            >
              Xem thực đơn
            </Link>
          </div>
        </div>

        <div className="h-56 md:h-64 rounded-xl overflow-hidden bg-stone-800 border border-stone-700">
          <img
            src="https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=900&q=80"
            alt="Không gian nhà hàng PTIT Bistro"
            className="w-full h-full object-cover"
          />
        </div>
      </div>

      {/* Featured Dishes */}
      <div>
        <h2 className="text-xl font-bold text-slate-800 uppercase mb-6">
          Món ăn nổi bật (Best Seller)
        </h2>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-80 animate-pulse rounded-xl bg-gray-200" />
            ))}
          </div>
        ) : featured.length === 0 ? (
          <p className="text-slate-500 text-center py-8 bg-white rounded-xl border border-gray-200">
            Chưa có món ăn nào. Hãy đăng nhập Admin để thêm món vào thực đơn.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featured.map((item) => (
              <div
                key={item._id}
                className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm flex flex-col justify-between"
              >
                <div>
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-full h-40 object-cover rounded-lg mb-4"
                  />
                  <h3 className="font-semibold text-slate-900 mb-2">{item.name}</h3>
                </div>

                <div className="flex items-center justify-between pt-2">
                  <span className="text-red-600 font-bold">
                    {formatVND(item.price)}
                  </span>
                  <button
                    disabled={!item.isAvailable}
                    onClick={() =>
                      dispatch(
                        addToCart({
                          _id: item._id,
                          name: item.name,
                          price: item.price,
                          image: item.image,
                        })
                      )
                    }
                    className="bg-amber-600 hover:bg-amber-700 disabled:bg-gray-300 text-white text-xs font-semibold px-4 py-2 rounded-lg transition cursor-pointer"
                  >
                    + Thêm
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <footer className="bg-gray-200 text-slate-700 text-sm text-center py-4 px-4 rounded-xl">
        Footer: Địa chỉ Cầu Giấy, Hà Nội | Giờ mở cửa: 10:00 - 22:00 | Hotline: 09xx.xxx.xxx
      </footer>
    </div>
  );
}