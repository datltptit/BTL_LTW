import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export interface CartItem {
  _id: string;
  name: string;
  price: number;
  image?: string;
  quantity: number;
}

interface CartState {
  items: CartItem[];
  note: string;
  tableNumber: string;
}

const STORAGE_KEY = 'ptit_bistro_cart';

const loadInitialState = (): CartState => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) return JSON.parse(saved);
  } catch (e) {
    console.error('Lỗi đọc giỏ hàng từ localStorage:', e);
  }
  return { items: [], note: '', tableNumber: 'Bàn 03' };
};

const saveState = (state: CartState) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    console.error('Lỗi lưu giỏ hàng:', e);
  }
};

const cartSlice = createSlice({
  name: 'cart',
  initialState: loadInitialState(),
  reducers: {
    addToCart: (state, action: PayloadAction<Omit<CartItem, 'quantity'>>) => {
      const existing = state.items.find((item) => item._id === action.payload._id);
      if (existing) {
        existing.quantity += 1;
      } else {
        state.items.push({ ...action.payload, quantity: 1 });
      }
      saveState(state);
    },
    increaseQuantity: (state, action: PayloadAction<string>) => {
      const item = state.items.find((i) => i._id === action.payload);
      if (item) item.quantity += 1;
      saveState(state);
    },
    decreaseQuantity: (state, action: PayloadAction<string>) => {
      const idx = state.items.findIndex((i) => i._id === action.payload);
      if (idx !== -1) {
        if (state.items[idx].quantity > 1) {
          state.items[idx].quantity -= 1;
        } else {
          state.items.splice(idx, 1);
        }
      }
      saveState(state);
    },
    removeFromCart: (state, action: PayloadAction<string>) => {
      state.items = state.items.filter((i) => i._id !== action.payload);
      saveState(state);
    },
    setOrderNote: (state, action: PayloadAction<string>) => {
      state.note = action.payload;
      saveState(state);
    },
    setTableNumber: (state, action: PayloadAction<string>) => {
      state.tableNumber = action.payload;
      saveState(state);
    },
    clearCart: (state) => {
      state.items = [];
      state.note = '';
      saveState(state);
    },
  },
});

export const {
  addToCart,
  increaseQuantity,
  decreaseQuantity,
  removeFromCart,
  setOrderNote,
  setTableNumber,
  clearCart,
} = cartSlice.actions;

export default cartSlice.reducer;