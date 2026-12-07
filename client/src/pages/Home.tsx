import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { ArrowRight, Clock3, MapPin, Plus, Star } from 'lucide-react';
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
        // API hiện trả toàn bộ thực đơn, nên giới hạn món hiển thị tại trang chủ.
        const res = await api.get('/menu?limit=4');
        setFeatured(Array.isArray(res.data) ? res.data.slice(0, 4) : []);
      } catch (err) {
        console.error('Lỗi tải món nổi bật:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchFeatured();
  }, []);

  return (
    <div className="mx-auto max-w-7xl space-y-16 px-4 py-7 sm:px-6 sm:py-10">
      <section className="relative isolate min-h-[440px] overflow-hidden rounded-[2rem] bg-stone-900 text-white shadow-xl shadow-stone-900/10">
        <img
          src="https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1800&q=85"
          alt="Không gian nhà hàng PTIT Bistro"
          className="absolute inset-0 -z-20 h-full w-full object-cover"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-stone-950 via-stone-950/85 to-stone-950/15" />
        <div className="flex min-h-[440px] max-w-2xl flex-col justify-center px-6 py-12 sm:px-10 lg:px-14">
          <span className="mb-5 inline-flex w-fit items-center gap-2 rounded-full border border-amber-200/30 bg-stone-950/30 px-3 py-1.5 text-xs font-semibold tracking-wide text-amber-200 backdrop-blur">
            <Star size={13} fill="currentColor" /> HƯƠNG VỊ ĐƯỢC CHỌN LỌC
          </span>
          <h1 className="max-w-xl font-sans text-4xl font-semibold leading-[1.12] tracking-normal sm:text-5xl lg:text-6xl">
            Bữa ăn ngon <span className="whitespace-nowrap">bắt</span> đầu từ những điều <span className="italic text-amber-300">chân thành.</span>
          </h1>
          <p className="mt-5 max-w-lg text-sm leading-7 text-stone-200 sm:text-base">
            Nguyên liệu tươi mỗi ngày, món ăn đậm vị và không gian ấm cúng — dành cho những cuộc gặp gỡ đáng nhớ.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/booking" className="inline-flex items-center gap-2 rounded-full bg-amber-300 px-6 py-3 text-sm font-bold text-stone-950 transition hover:bg-amber-200">
              Đặt bàn ngay <ArrowRight size={16} />
            </Link>
            <Link to="/menu" className="rounded-full border border-white/50 px-6 py-3 text-sm font-semibold text-white transition hover:border-white hover:bg-white/10">
              Khám phá thực đơn
            </Link>
          </div>
          <div className="mt-9 flex flex-wrap gap-x-6 gap-y-2 text-xs font-medium text-stone-200">
            <span className="inline-flex items-center gap-2"><MapPin size={14} className="text-amber-300" /> Cầu Giấy, Hà Nội</span>
            <span className="inline-flex items-center gap-2"><Clock3 size={14} className="text-amber-300" /> Mở cửa 10:00 – 22:00</span>
          </div>
        </div>
      </section>

      <section>
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-orange-800">Được yêu thích</p>
            <h2 className="font-serif text-3xl font-semibold text-stone-900 sm:text-4xl">Món ngon nổi bật</h2>
            <p className="mt-2 text-sm text-stone-500">Những lựa chọn làm nên hương vị của PTIT Bistro.</p>
          </div>
          <Link to="/menu" className="inline-flex items-center gap-2 rounded-full border border-stone-300 px-4 py-2.5 text-sm font-semibold text-stone-700 transition hover:border-stone-900 hover:text-stone-950">
            Xem tất cả <ArrowRight size={15} />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-80 animate-pulse rounded-3xl bg-stone-200" />
            ))}
          </div>
        ) : featured.length === 0 ? (
          <p className="rounded-2xl border border-stone-200 bg-white py-10 text-center text-stone-500">
            Chưa có món ăn nào. Hãy đăng nhập Admin để thêm món vào thực đơn.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((item) => (
              <div
                key={item._id}
                className="group flex flex-col overflow-hidden rounded-3xl border border-stone-200/80 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-stone-900/10"
              >
                <div className="relative h-52 overflow-hidden bg-stone-100">
                  <img src={item.image} alt={item.name} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
                  <span className="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1 text-[11px] font-semibold text-stone-700 backdrop-blur">{item.category || 'Bếp nhà'}</span>
                </div>
                <div className="flex flex-1 flex-col p-4">
                  <h3 className="font-semibold text-stone-900">{item.name}</h3>
                  <div className="mt-auto flex items-center justify-between pt-5">
                    <span className="text-base font-bold text-orange-900">{formatVND(item.price)}</span>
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
                    aria-label={`Thêm ${item.name} vào giỏ hàng`}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-stone-900 text-white transition hover:bg-orange-900 disabled:bg-stone-300"
                  >
                    <Plus size={17} />
                  </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}