import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import api from '../services/api';
import { type RootState } from '../store/store';
import {
  addToCart,
  updateQuantity,
  removeFromCart,
  clearCart,
} from '../store/cartSlice';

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
  const [note, setNote] = useState('');
  const [orderMessage, setOrderMessage] = useState('');
  const [loading, setLoading] = useState(true);

  const dispatch = useDispatch();
  const cartItems = useSelector((state: RootState) => state.cart.items);

  const totalPrice = cartItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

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

  const handleCheckout = () => {
    if (cartItems.length === 0) return;
    setOrderMessage('Xác nhận gọi món thành công! Bếp đang chuẩn bị.');
    setNote('');
    dispatch(clearCart());
    setTimeout(() => setOrderMessage(''), 4000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 space-y-6">
          <div className="bg-white border border-gray-200 rounded-xl p-4 flex flex-col sm:flex-row gap-3 items-center shadow-sm">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm kiếm: Nhập tên món ăn..."
              className="w-full sm:flex-1 bg-gray-50 border border-gray-300 rounded-lg px-4 py-2 text-sm text-slate-900 focus:outline-none focus:border-red-600"
            />
            <div className="flex flex-wrap gap-2 w-full sm:w-auto">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setCategory(cat)}
                  className={`px-3.5 py-2 rounded-lg text-xs font-medium transition cursor-pointer ${
                    category === cat
                      ? 'bg-red-700 text-white'
                      : 'bg-gray-100 text-slate-700 hover:bg-gray-200'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <p className="text-slate-500 text-center py-12">Đang tải thực đơn...</p>
          ) : items.length === 0 ? (
            <p className="text-slate-500 text-center py-12 bg-white border border-gray-200 rounded-xl">
              Chưa có món ăn nào phù hợp.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
              {items.map((item) => (
                <div
                  key={item._id}
                  className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm flex flex-col justify-between"
                >
                  <div>
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-full h-36 object-cover rounded-lg mb-3"
                    />
                    <h3 className="font-semibold text-slate-900 mb-1">
                      {item.name}
                    </h3>
                    <p className="text-red-600 font-bold text-sm mb-3">
                      {item.price.toLocaleString('vi-VN')}đ
                    </p>
                  </div>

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
                    className="w-full bg-slate-900 hover:bg-slate-800 disabled:bg-gray-300 disabled:text-gray-500 text-white text-xs font-semibold py-2.5 rounded-lg transition cursor-pointer disabled:cursor-not-allowed"
                  >
                    {item.isAvailable ? '+ Thêm vào giỏ' : 'Hết món'}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-4 bg-white border-2 border-red-600 rounded-2xl overflow-hidden shadow-sm sticky top-20">
          <div className="bg-red-700 text-white text-center font-bold py-3.5 text-sm tracking-wide">
            GIỎ MÓN (Redux Toolkit)
          </div>

          <div className="p-4 space-y-4">
            {orderMessage && (
              <div className="bg-emerald-50 border border-emerald-400 text-emerald-700 text-xs p-3 rounded-lg">
                {orderMessage}
              </div>
            )}

            {cartItems.length === 0 ? (
              <p className="text-slate-400 text-sm text-center py-6">
                Chưa có món nào trong giỏ.
              </p>
            ) : (
              <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                {cartItems.map((item) => (
                  <div
                    key={item._id}
                    className="border border-gray-200 rounded-lg p-3 flex items-center justify-between gap-2"
                  >
                    <div>
                      <p className="font-medium text-sm text-slate-900">
                        {item.name}
                      </p>
                      <div className="flex items-center gap-2 mt-1 text-xs text-slate-600">
                        <button
                          onClick={() =>
                            dispatch(
                              updateQuantity({
                                id: item._id,
                                quantity: item.quantity - 1,
                              })
                            )
                          }
                          className="px-1.5 py-0.5 bg-gray-100 hover:bg-gray-200 rounded cursor-pointer"
                        >
                          -
                        </button>
                        <span>x{item.quantity}</span>
                        <button
                          onClick={() =>
                            dispatch(
                              updateQuantity({
                                id: item._id,
                                quantity: item.quantity + 1,
                              })
                            )
                          }
                          className="px-1.5 py-0.5 bg-gray-100 hover:bg-gray-200 rounded cursor-pointer"
                        >
                          +
                        </button>
                        <span className="text-slate-400">|</span>
                        <span className="font-medium text-slate-800">
                          {(item.price * item.quantity).toLocaleString('vi-VN')}đ
                        </span>
                      </div>
                    </div>

                    <button
                      onClick={() => dispatch(removeFromCart(item._id))}
                      className="text-red-500 hover:text-red-700 font-bold text-sm px-2 cursor-pointer"
                    >
                      X
                    </button>
                  </div>
                ))}
              </div>
            )}

            <textarea
              rows={2}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Ghi chú bếp: Ít cay, không hành..."
              className="w-full bg-gray-50 border border-gray-300 rounded-lg p-2.5 text-sm text-slate-800 focus:outline-none focus:border-red-600"
            />

            <div className="flex items-center justify-between pt-2 border-t border-gray-200">
              <span className="font-medium text-slate-700">Tổng cộng:</span>
              <span className="text-xl font-bold text-red-600">
                {totalPrice.toLocaleString('vi-VN')}đ
              </span>
            </div>

            <button
              onClick={handleCheckout}
              disabled={cartItems.length === 0}
              className="w-full bg-emerald-700 hover:bg-emerald-800 disabled:bg-gray-300 text-white font-bold py-3 rounded-xl transition cursor-pointer disabled:cursor-not-allowed"
            >
              XÁC NHẬN GỌI MÓN
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}