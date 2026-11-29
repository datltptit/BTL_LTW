import { Link } from 'react-router-dom';

export default function Home() {
  return (
    <div className="min-h-[calc(100vh-4rem)] flex flex-col items-center justify-center px-4 text-center">
      <span className="text-amber-500 font-semibold tracking-widest uppercase text-sm mb-3">
        Ẩm thực tinh hoa
      </span>
      <h1 className="text-4xl md:text-6xl font-bold text-white mb-6 max-w-3xl leading-tight">
        Đặt Bàn & Gọi Món Trực Tuyến Nhanh Chóng
      </h1>
      <p className="text-zinc-400 max-w-xl mb-8 text-lg">
        Trải nghiệm không gian sang trọng, thực đơn đa dạng và đặt chỗ trước chỉ trong vài giây.
      </p>
      <div className="flex gap-4">
        <Link
          to="/menu"
          className="bg-amber-500 hover:bg-amber-600 text-zinc-950 font-semibold px-6 py-3 rounded-lg transition"
        >
          Xem Thực Đơn
        </Link>
        <Link
          to="/register"
          className="border border-zinc-700 hover:border-amber-500 text-zinc-200 px-6 py-3 rounded-lg transition"
        >
          Tạo Tài Khoản
        </Link>
      </div>
    </div>
  );
}