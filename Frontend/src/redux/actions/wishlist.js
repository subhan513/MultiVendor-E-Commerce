import { writeJSON, removeKey } from "../../utils/storage";

const persist = (getState) =>
  writeJSON("wishlistItems", getState().wishlist.wishlist);

export const addtoWishlist = (data) => async (dispatch, getState) => {
  dispatch({ type: "addToWishlist", payload: data });
  persist(getState);
  return data;
};

export const removeFromWishlist = (data) => async (dispatch, getState) => {
  dispatch({ type: "removefromWishlist", payload: data._id });
  persist(getState);
  return data;
};

export const clearWishlist = () => async (dispatch) => {
  dispatch({ type: "clearWishlist" });
  removeKey("wishlistItems");
};
