import { createSlice } from "@reduxjs/toolkit";

const initialAuth = {
  user: localStorage.getItem("mh_user") ? JSON.parse(localStorage.getItem("mh_user")) : null,
  token: localStorage.getItem("mh_token"),
  isAuthenticated: !!localStorage.getItem("mh_token"),
  loading: false,
  error: null,
};

const authSlice = createSlice({
  name: "auth",
  initialState: initialAuth,
  reducers: {
    loginStart(state) {
      state.loading = true;
      state.error = null;
    },
    loginSuccess(state, action) {
      state.loading = false;
      state.isAuthenticated = true;
      state.user = action.payload.user;
      state.token = action.payload.token;
      localStorage.setItem("mh_token", action.payload.token);
      localStorage.setItem("mh_user", JSON.stringify(action.payload.user));
    },
    loginFailure(state, action) {
      state.loading = false;
      state.error = action.payload;
    },
    registerSuccess(state, action) {
      state.loading = false;
      state.isAuthenticated = true;
      state.user = action.payload.user;
      state.token = action.payload.token;
      localStorage.setItem("mh_token", action.payload.token);
      localStorage.setItem("mh_user", JSON.stringify(action.payload.user));
    },
    logout(state) {
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
      localStorage.removeItem("mh_token");
      localStorage.removeItem("mh_user");
    },
    updateAddresses(state, action) {
      if (state.user) {
        state.user.addresses = action.payload;
        localStorage.setItem("mh_user", JSON.stringify(state.user));
      }
    },
    updateUserProfile(state, action) {
      state.user = action.payload;
      localStorage.setItem("mh_user", JSON.stringify(action.payload));
    }
  }
});

const initialCart = {
  items: localStorage.getItem("mh_cart") ? JSON.parse(localStorage.getItem("mh_cart")) : [],
  coupon: null,
  discount: 0,
  shipping: 10,
};

const cartSlice = createSlice({
  name: "cart",
  initialState: initialCart,
  reducers: {
    addToCart(state, action) {
      const { product, quantity, selectedColor, selectedStorage } = action.payload;
      const existingIdx = state.items.findIndex(
        itm => 
          itm.product.id === product.id && 
          itm.selectedColor === selectedColor && 
          itm.selectedStorage === selectedStorage
      );

      if (existingIdx !== -1) {
        state.items[existingIdx].quantity += quantity;
      } else {
        state.items.push(action.payload);
      }
      localStorage.setItem("mh_cart", JSON.stringify(state.items));
    },
    removeFromCart(state, action) {
      state.items = state.items.filter(
        itm => 
          !(itm.product.id === action.payload.productId && 
            itm.selectedColor === action.payload.color && 
            itm.selectedStorage === action.payload.storage)
      );
      localStorage.setItem("mh_cart", JSON.stringify(state.items));
    },
    updateQuantity(state, action) {
      const found = state.items.find(
        itm => 
          itm.product.id === action.payload.productId && 
          itm.selectedColor === action.payload.color && 
          itm.selectedStorage === action.payload.storage
      );
      if (found) {
        found.quantity = Math.max(1, action.payload.quantity);
      }
      localStorage.setItem("mh_cart", JSON.stringify(state.items));
    },
    applyCoupon(state, action) {
      state.coupon = action.payload;
    },
    clearCart(state) {
      state.items = [];
      state.coupon = null;
      state.discount = 0;
      localStorage.removeItem("mh_cart");
    }
  }
});

const initialWishlist = {
  items: localStorage.getItem("mh_wishlist") ? JSON.parse(localStorage.getItem("mh_wishlist")) : [],
};

const wishlistSlice = createSlice({
  name: "wishlist",
  initialState: initialWishlist,
  reducers: {
    toggleWishlist(state, action) {
      const idx = state.items.findIndex(item => item.id === action.payload.id);
      if (idx !== -1) {
        state.items.splice(idx, 1);
      } else {
        state.items.push(action.payload);
      }
      localStorage.setItem("mh_wishlist", JSON.stringify(state.items));
    }
  }
});

const initialCompare = {
  products: [],
};

const compareSlice = createSlice({
  name: "compare",
  initialState: initialCompare,
  reducers: {
    toggleCompare(state, action) {
      const idx = state.products.findIndex(p => p.id === action.payload.id);
      if (idx !== -1) {
        state.products.splice(idx, 1);
      } else {
        if (state.products.length < 3) {
          state.products.push(action.payload);
        }
      }
    },
    addToCompare(state, action) {
      const exists = state.products.some(p => p.id === action.payload.id);
      if (!exists && state.products.length < 3) {
        state.products.push(action.payload);
      }
    },
    removeFromCompare(state, action) {
      state.products = state.products.filter(p => p.id !== action.payload);
    },
    clearCompare(state) {
      state.products = [];
    }
  }
});

const initialUI = {
  darkMode: localStorage.getItem("mh_darkMode") === "true",
  searchQuery: "",
};

const uiSlice = createSlice({
  name: "ui",
  initialState: initialUI,
  reducers: {
    toggleDarkMode(state) {
      state.darkMode = !state.darkMode;
      localStorage.setItem("mh_darkMode", state.darkMode.toString());
    },
    setSearchQuery(state, action) {
      state.searchQuery = action.payload;
    }
  }
});

// Export all Reducers and Actions
export const authActions = authSlice.actions;
export const cartActions = cartSlice.actions;
export const wishlistActions = wishlistSlice.actions;
export const compareActions = compareSlice.actions;
export const uiActions = uiSlice.actions;

export const authReducer = authSlice.reducer;
export const cartReducer = cartSlice.reducer;
export const wishlistReducer = wishlistSlice.reducer;
export const compareReducer = compareSlice.reducer;
export const uiReducer = uiSlice.reducer;
