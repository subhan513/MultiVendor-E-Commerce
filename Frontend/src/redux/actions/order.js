import axios from "axios"
import {server}  from "../../server";
import { getApiErrorMessage } from "../../utils/apiError";


export const getAllOrders = (userId) =>async (dispatch) => {
  try {

    dispatch({
      type : "getAllOrdesUserRequest"
    })

    // Guard against requesting `/get-all-orders/undefined`, which returns an
    // error the UI then renders as a failed load rather than an empty list.
    if (!userId) {
      dispatch({ type: "getAllOrdesUserSuccess", payload: [] });
      return;
    }

    const {data} = await axios.get(`${server}/order/get-all-orders/${userId}`, {
      withCredentials: true,
    });
    dispatch({
      type : "getAllOrdesUserSuccess",
      payload : data.orders
    })
  }
  catch(error) {
    dispatch({
      type : "getAllOrdesUserFailed",
      payload : getApiErrorMessage(error)
    })
  }
}

export const getAllSellerOrders = (shopId) =>async (dispatch) => {
  try {
    dispatch({
      type : "getAllOrdesShopRequest"
    })

    // Several dashboard pages used to call this with no id.
    if (!shopId) {
      dispatch({ type: "getAllOrdesShopSuccess", payload: [] });
      return;
    }

    const {data} = await axios.get(`${server}/order/get-all-shop-orders/${shopId}`, {
      withCredentials: true,
    })
    dispatch({
      type : "getAllOrdesShopSuccess",
      payload : data.Allorders
    })
  } catch (error) {
    dispatch({
      type : "getAllOrdesShopFailed",
      payload : getApiErrorMessage(error)
    })
  }
}
export const getAllOrdersOfAdmin = () => async (dispatch) => {
  try {
    dispatch({
      type: "adminAllOrdersRequest",
    });

    const { data } = await axios.get(`${server}/order/admin-all-orders`, {
      withCredentials: true,
    });

    dispatch({
      type: "adminAllOrdersSuccess",
      payload: data.orders,
    });
  } catch (error) {
    dispatch({
      type: "adminAllOrdersFailed",
      payload: getApiErrorMessage(error),
    });
  }
};