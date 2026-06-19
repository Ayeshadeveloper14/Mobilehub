import { configureStore } from "@reduxjs/toolkit";
import { 
  authReducer, 
  cartReducer, 
  wishlistReducer, 
  compareReducer, 
  uiReducer 
} from "./slices";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    cart: cartReducer,
    wishlist: wishlistReducer,
    compare: compareReducer,
    ui: uiReducer,
  },
});
