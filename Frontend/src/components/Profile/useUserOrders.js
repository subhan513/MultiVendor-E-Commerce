/**
 * The signed-in customer's orders, fetched once per user.
 *
 * Shared by the profile tabs and by the order tracking page, which each had
 * their own copy of this before.
 *
 * On the loading flag: a fresh store has `isLoading: false` and `orders: []`,
 * which is indistinguishable from "fetched, and this customer has no orders".
 * Treating that as loaded flashes the empty state for one painted frame before
 * the fetch effect runs. The previous fix tracked a `requested` flag and set it
 * inside the effect, which costs an extra render pass on every mount and is
 * exactly the cascading-render pattern React warns about.
 *
 * `success` and `error` already carry the information: both are falsy until a
 * request has resolved one way or the other, so the first paint is "loading"
 * without any state of our own. Returning to the page with orders already in
 * the store shows them immediately while the effect refetches, which is the
 * behaviour a shopper expects.
 */
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { getAllOrders } from "../../redux/actions/order";

export const useUserOrders = () => {
  const dispatch = useDispatch();
  const { orders, isLoading, error, success } = useSelector(
    (state) => state.order,
  );
  const { user } = useSelector((state) => state.user);
  const userId = user?._id;

  // Fetch on mount so a direct visit or a refresh is not an empty screen.
  useEffect(() => {
    if (!userId) return;
    dispatch(getAllOrders(userId));
  }, [dispatch, userId]);

  return {
    orders: Array.isArray(orders) ? orders : [],
    loading: isLoading || !userId || (!success && !error),
    error,
  };
};

export default useUserOrders;
