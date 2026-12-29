import axios from "axios"
import { server } from "../../server"
import { getApiErrorMessage } from "../../utils/apiError";

export const getAllSellers = () =>async (dispatch) => {
  try {
    dispatch({
      type : "getAllSellersRequest"
    })
    const {data}= await axios.get(`${server}/shop/getAllsellers`,{
      withCredentials : true
    })
  dispatch({
      type: "getAllSellersSuccess",
      payload: data.sellers,
    });
  } catch (error) {
     dispatch({
      type: "getAllSellerFailed",
      payload: getApiErrorMessage(error),
    });
  }
}