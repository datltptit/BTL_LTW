import React from 'react';
import { Clock3, MapPin, Phone } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="mt-16 border-t border-stone-800 bg-stone-950 text-stone-300">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
        <div className="sm:col-span-2">
          <p className="text-sm font-extrabold tracking-[0.16em] text-white">PTIT BISTRO</p>
          <p className="mt-3 max-w-md text-sm leading-6 text-stone-400">
            Nguyên liệu tươi ngon, món ăn chỉn chu và những khoảnh khắc đáng nhớ quanh bàn ăn.
          </p>
        </div>
        <div>
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.16em] text-amber-300">Ghé thăm</p>
          <p className="flex items-start gap-2 text-sm text-stone-400"><MapPin size={16} className="mt-0.5 shrink-0 text-amber-300" /> Cầu Giấy, Hà Nội</p>
        </div>
        <div className="space-y-3">
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.16em] text-amber-300">Liên hệ</p>
          <p className="flex items-center gap-2 text-sm text-stone-400"><Clock3 size={16} className="text-amber-300" /> Mỗi ngày, 10:00 – 22:00</p>
          <p className="flex items-center gap-2 text-sm text-stone-400"><Phone size={16} className="text-amber-300" /> 09xx.xxx.xxx</p>
        </div>
      </div>
      <div className="border-t border-stone-800 px-4 py-4 text-center text-xs text-stone-500">© PTIT Bistro · Hẹn gặp bạn bên bàn ăn.</div>
    </footer>
  );
};