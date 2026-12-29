import { createReducer } from "@reduxjs/toolkit";
import { readJSON } from "../../utils/storage";

// See the note in cart.js: the localStorage read must not be able to throw.
const initialState = {
  wishlist: readJSON("wishlistItems", []),
};

export const wishlistReducer = createReducer(initialState, (builder) => {
  builder
    .addCase("addToWishlist", (state, action) => {
      const item = action.payload;
      const exists = state.wishlist.find((i) => i._id === item._id);

      if (exists) {
        return {
          ...state,
          wishlist: state.wishlist.map((i) =>
            i._id === exists._id ? item : i,
          ),
        };
      }

      return { ...state, wishlist: [...state.wishlist, item] };
    })
    .addCase("removefromWishlist", (state, action) => ({
      ...state,
      wishlist: state.wishlist.filter((i) => i._id !== action.payload),
    }))
    .addCase("clearWishlist", (state) => ({ ...state, wishlist: [] }));
});
