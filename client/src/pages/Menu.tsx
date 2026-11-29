import { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import api from '../services/api';
import { addToCart } from '../store/cartSlice';

interface MenuItem {
  _id: string;
  name: string;
  description: string;
  price: number;
  image: string;
  category: string;
  isAvailable: boolean;
}

const CATEGORIES = ['Tất cả', 'Khai vị', 'Món chính', 'Món lẩu', 'Đồ uống', 'Tráng miệng'];

export default function Menu() {
  const [items, setItems] = useState<MenuItem[]>([]);
  const [category, setCategory] = useState('Tất cả');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const dispatch = useDispatch();

  useEffect(() => {
    const fetchMenu = async () => {
      setLoading(true);
      try {
        const res = await api.get('/menu', {
          params: { category, search },
        });
        setItems(res.data);
      } catch (err) {
        console.error('Lỗi tải thực đơn:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchMenu();
  }, [category, search]);

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <h1 className="text-3xl font-bold text-white">Thực Đơn Nhà Hàng</h1>

        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Tìm kiếm món ăn..."
          className="w-full md:w-72 bg-zinc-900 border border-zinc-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-amber-500"
        />
      </div>

      <div className="flex flex-wrap gap-2 mb-8">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setCategory(cat)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition cursor-pointer ${
              category === cat
                ? 'bg-amber-500 text-zinc-950'
                : 'bg-zinc-900 text-zinc-300 hover:bg-zinc-800 border border-zinc-800'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="text-zinc-400 text-center py-12">Đang tải thực đơn...</p>
      ) : items.length === 0 ? (
        <p className="text-zinc-400 text-center py-12">
          Chưa có món ăn nào phù hợp.
        </p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map((item) => (
            <div
              key={item._id}
              className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden flex flex-col"
            >
              <img
                src={item.image}
                alt={item.name}
                className="w-full h-48 object-cover"
              />
              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <h3 className="text-lg font-semibold text-white">
                      {item.name}
                    </h3>
                    <span className="text-xs bg-zinc-800 text-amber-400 px-2.5 py-1 rounded-full">
                      {item.category}
                    </span>
                  </div>
                  <p className="text-sm text-zinc-400 mb-4 line-clamp-2">
                    {item.description || 'Món ăn đặc trưng của nhà hàng.'}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-zinc-800">
                  <span className="text-lg font-bold text-amber-500">
                    {item.price.toLocaleString('vi-VN')} đ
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
                    className="bg-amber-500 hover:bg-amber-600 disabled:bg-zinc-800 disabled:text-zinc-500 text-zinc-950 text-xs font-semibold px-3 py-2 rounded-lg transition cursor-pointer disabled:cursor-not-allowed"
                  >
                    {item.isAvailable ? '+ Thêm vào giỏ' : 'Hết món'}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}