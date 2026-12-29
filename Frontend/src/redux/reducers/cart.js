import { createReducer } from "@reduxjs/toolkit";
import { readJSON } from "../../utils/storage";

// Seeded from localStorage through a guarded reader: a bare
// JSON.parse(localStorage.getItem(...)) here throws at module-evaluation time
// on a corrupt value and white-screens the app before React mounts.
const initialState = {
  cartItems: readJSON("cartItems", []),
};

export const cartReducer = createReducer(initialState, (builder) => {
  builder
    .addCase("addtoCart", (state, action) => {
      const item = action.payload;
      const exists = state.cartItems.find((i) => i._id === item._id);

      if (exists) {
        return {
          ...state,
          cartItems: state.cartItems.map((i) =>
            i._id === exists._id ? item : i,
          ),
        };
      }

      return { ...state, cartItems: [...state.cartItems, item] };
    })
    .addCase("removefromCart", (state, action) => ({
      ...state,
      cartItems: state.cartItems.filter((i) => i._id !== action.payload),
    }))
    // Lets the order flow empty the cart through redux instead of writing to
    // localStorage directly and leaving the store out of sync.
    .addCase("clearCart", (state) => ({ ...state, cartItems: [] }));
});
