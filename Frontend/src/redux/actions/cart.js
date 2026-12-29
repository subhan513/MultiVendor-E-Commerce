import { writeJSON, removeKey } from "../../utils/storage";

const persist = (getState) =>
  writeJSON("cartItems", getState().cart.cartItems);

export const addToCart = (data) => async (dispatch, getState) => {
  dispatch({ type: "addtoCart", payload: data });
  persist(getState);
  return data;
};

export const RemoveFromCart = (data) => async (dispatch, getState) => {
  dispatch({ type: "removefromCart", payload: data._id });
  persist(getState);
  return data;
};

/** Empties the cart in both the store and localStorage after a placed order. */
export const clearCart = () => async (dispatch) => {
  dispatch({ type: "clearCart" });
  removeKey("cartItems");
};
