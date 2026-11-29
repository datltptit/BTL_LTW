import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { apiRequest, formatVND } from '../services/api';
import { addToCart } from '../store/cartSlice';

interface Dish {
  _id: string;
  name: string;
  price: number;
  image?: string;
  category?: string;
}

export const HomePage: React.FC = () => {
  const [featured, setFeatured] = useState<Dish[]>([]);
  const [loading, setLoading] = useState(true);
  const dispatch = useDispatch();

  useEffect(() => {
    apiRequest<{ data: Dish[] }>('/menu?limit=4')
      .then((res) => setFeatured(res.data || []))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      {/* HeroBanner */}
      <section className="grid grid-cols-1 items-center gap-8 rounded-2xl bg-[#24201e] p-8 text-white shadow-lg lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl lg:text-4xl">
            HƯƠNG VỊ TINH HOA — ĐẶT BÀN TRONG 30 GIÂY
          </h1>
          <p className="text-sm text-gray-300 sm:text-base">
            Khám phá thực đơn đặc sắc, chọn vị trí bàn yêu thích và gọi món trực tuyến nhanh chóng.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              to="/booking"
              className="rounded-lg bg-red-700 px-6 py-3 text-sm font-semibold text-white hover:bg-red-600 transition"
            >
              Đặt bàn ngay
            </Link>
            <Link
              to="/menu"
              className="rounded-lg border border-gray-400 px-6 py-3 text-sm font-semibold text-white hover:bg-white/10 transition"
            >
              Xem thực đơn
            </Link>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="flex h-52 items-center justify-center overflow-hidden rounded-xl border border-gray-600 bg-[#35302d] text-sm text-gray-400">
            <img
              src="https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&q=80"
              alt="Không gian PTIT Bistro"
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* FeaturedDishes (4 món nổi bật) */}
      <section className="mt-10">
        <h2 className="mb-5 text-lg font-bold uppercase tracking-wide text-gray-800">
          Món ăn nổi bật (Best Seller)
        </h2>

        {loading ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-64 animate-pulse rounded-xl bg-gray-200" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((dish) => (
              <div
                key={dish._id}
                className="flex flex-col justify-between rounded-xl border border-gray-200 bg-white p-4 shadow-sm transition hover:shadow-md"
              >
                <div>
                  <div className="mb-3 h-36 w-full overflow-hidden rounded-lg bg-gray-100">
                    {dish.image ? (
                      <img src={dish.image} alt={dish.name} className="h-full w-full object-cover" />
                    ) : (
                      <div className="flex h-full items-center justify-center text-xs text-gray-400">
                        [Ảnh món]
                      </div>
                    )}
                  </div>
                  <h3 className="font-semibold text-gray-900">{dish.name}</h3>
                </div>

                <div className="mt-4 flex items-center justify-between">
                  <span className="font-bold text-red-600">{formatVND(dish.price)}</span>
                  <button
                    onClick={() => dispatch(addToCart(dish))}
                    className="rounded-lg bg-amber-600 px-4 py-1.5 text-sm font-semibold text-white hover:bg-amber-500 transition"
                  >
                    + Thêm
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};