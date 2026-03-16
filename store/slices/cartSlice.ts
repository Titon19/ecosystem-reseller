import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface CartItem {
  id: number;
  productId: number;
  qty: number;
  isSelected: boolean;
  productName: string;
  productImage?: string;
  sku: string;
  price: number;
  basePrice: number;
}

interface CartState {
  items: CartItem[];
  selectedAddressId: number | null;
  selectedOriginId: number | null;
  selectedShippingOptionId: number | null;
  note: string;
}

const initialState: CartState = {
  items: [],
  selectedAddressId: null,
  selectedOriginId: null,
  selectedShippingOptionId: null,
  note: '',
};

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addToCart: (state, action: PayloadAction<CartItem>) => {
      const existing = state.items.find(i => i.productId === action.payload.productId);
      if (existing) {
        existing.qty += action.payload.qty;
      } else {
        state.items.push(action.payload);
      }
    },
    updateQty: (state, action: PayloadAction<{ productId: number; qty: number }>) => {
      const item = state.items.find(i => i.productId === action.payload.productId);
      if (item) {
        item.qty = action.payload.qty;
      }
    },
    removeItem: (state, action: PayloadAction<number>) => {
      state.items = state.items.filter(i => i.productId !== action.payload);
    },
    toggleSelection: (state, action: PayloadAction<number>) => {
      const item = state.items.find(i => i.productId === action.payload);
      if (item) {
        item.isSelected = !item.isSelected;
      }
    },
    setSelectedAddress: (state, action: PayloadAction<number | null>) => {
      state.selectedAddressId = action.payload;
    },
    setCartNote: (state, action: PayloadAction<string>) => {
      state.note = action.payload;
    },
    clearCart: (state) => {
      state.items = [];
      state.note = '';
    },
  },
});

export const { 
  addToCart, 
  updateQty, 
  removeItem, 
  toggleSelection, 
  setSelectedAddress,
  setCartNote,
  clearCart
} = cartSlice.actions;

export default cartSlice.reducer;
