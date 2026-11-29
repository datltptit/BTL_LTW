import { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Link } from 'react-router-dom';
import { type RootState } from '../store/store';
import {
  updateQuantity,
  removeFromCart,
  clearCart,
} from '../store/cartSlice';

export default function Cart() {
  const { items } = useSelector((state: RootState) => state.cart);
  const dispatch = useDispatch();
  const [ordered, setOrdered] = useState(false);

  const totalPrice = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const handleCheckout = () => {
    setOrdered(true);
    dispatch(clearCart());
  };

  if (ordered) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <h2 className="text-3xl font-bold text-amber-500 mb-4">
          Đặt món thành công!
        </h2>
        <p className="text-zinc-400 mb-8">
          Nhà hàng đã ghi nhận yêu cầu của bạn và sẽ chuẩn bị ngay.
        </p>
        <Link
          to="/menu"
          className="bg-amber-500 hover:bg-amber-600 text-zinc-950 font-semibold px-6 py-3 rounded-lg transition"
        >
          Quay lại Thực đơn
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold text-white mb-8">Giỏ Hàng Của Bạn</h1>

      {items.length === 0 ? (
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-10 text-center">
          <p className="text-zinc-400 mb-6">Giỏ hàng đang trống.</p>
          <Link
            to="/menu"
            className="bg-amber-500 hover:bg-amber-600 text-zinc-950 font-semibold px-6 py-2.5 rounded-lg transition"
          >
            Xem Thực Đơn
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl divide-y divide-zinc-800">
            {items.map((item) => (
              <div
                key={item._id}
                className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-center gap-4">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-16 h-16 rounded-lg object-cover"
                  />
                  <div>
                    <h3 className="font-semibold text-white">{item.name}</h3>
                    <p className="text-sm text-amber-400">
                      {item.price.toLocaleString('vi-VN')} đ
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="flex items-center border border-zinc-700 rounded-lg overflow-hidden">
                    <button
                      onClick={() =>
                        dispatch(
                          updateQuantity({
                            id: item._id,
                            quantity: item.quantity - 1,
                          })
                        )
                      }
                      className="px-3 py-1 bg-zinc-800 hover:bg-zinc-700 text-white cursor-pointer"
                    >
                      -
                    </button>
                    <span className="px-4 py-1 text-white text-sm">
                      {item.quantity}
                    </span>
                    <button
                      onClick={() =>
                        dispatch(
                          updateQuantity({
                            id: item._id,
                            quantity: item.quantity + 1,
                          })
                        )
                      }
                      className="px-3 py-1 bg-zinc-800 hover:bg-zinc-700 text-white cursor-pointer"
                    >
                      +
                    </button>
                  </div>

                  <button
                    onClick={() => dispatch(removeFromCart(item._id))}
                    className="text-sm text-red-400 hover:text-red-300 cursor-pointer"
                  >
                    Xóa
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <span className="text-zinc-400 text-sm">Tổng thanh toán:</span>
              <p className="text-2xl font-bold text-amber-500">
                {totalPrice.toLocaleString('vi-VN')} đ
              </p>
            </div>
            <button
              onClick={handleCheckout}
              className="w-full sm:w-auto bg-amber-500 hover:bg-amber-600 text-zinc-950 font-semibold px-8 py-3 rounded-lg transition cursor-pointer"
            >
              Xác nhận đặt món
            </button>
          </div>
        </div>
      )}
    </div>
  );
}