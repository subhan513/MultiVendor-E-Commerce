import axios from "axios";
import { server } from "../../server";
import { getApiErrorMessage } from "../../utils/apiError";

/**
 * Create a product for a shop.
 *
 * `shopId` is required so the shop's product list can be refetched afterwards;
 * previously `getAllProductsShop()` was called with no argument, which
 * requested `/get-all-products/undefined` and left the seller looking at an
 * empty list immediately after a successful create.
 */
export const createProduct = (newForm, shopId) => async (dispatch) => {
  try {
    dispatch({ type: "productCreateRequest" });

    const { data } = await axios.post(
      `${server}/product/create-product`,
      newForm,
      {
        headers: { "Content-Type": "multipart/form-data" },
        withCredentials: true,
      },
    );

    dispatch({
      type: "productCreateSuccess",
      payload: data.product,
    });

    const resolvedShopId = shopId || data.product?.shopId || data.product?.shop?._id;
    if (resolvedShopId) {
      dispatch(getAllProductsShop(resolvedShopId));
    }

    return data;
  } catch (error) {
    const message = getApiErrorMessage(error, "Could not create the product.");
    dispatch({ type: "productCreateFailure", payload: message });
    throw error;
  }
};

export const getAllProductsShop = (id) => async (dispatch) => {
  try {
    dispatch({ type: "getAllProductsshopRequest" });

    if (!id) {
      // Guard against requesting `/get-all-products/undefined`.
      dispatch({ type: "getAllProductsshopSuccess", payload: [] });
      return;
    }

    const { data } = await axios.get(
      `${server}/product/get-all-products/${id}`,
      { withCredentials: true },
    );

    dispatch({
      type: "getAllProductsshopSuccess",
      payload: data.products,
    });
  } catch (error) {
    dispatch({
      type: "getAllProductsshopFailure",
      payload: getApiErrorMessage(error, "Could not load this shop's products."),
    });
  }
};

export const deleteProduct = (id, shopId) => async (dispatch) => {
  try {
    dispatch({ type: "deleteProductRequest" });

    const { data } = await axios.delete(
      `${server}/product/delete-product/${id}`,
      { withCredentials: true },
    );

    dispatch({
      type: "deleteProductSuccess",
      payload: data.message,
    });

    if (shopId) {
      dispatch(getAllProductsShop(shopId));
    }

    return data;
  } catch (error) {
    const message = getApiErrorMessage(error, "Could not delete the product.");
    dispatch({ type: "deleteProductFailure", payload: message });
    throw error;
  }
};

export const getAllProducts = () => async (dispatch) => {
  try {
    dispatch({ type: "getallProductsRequest" });

    const { data } = await axios.get(`${server}/product/getallproducts`);

    dispatch({
      type: "getallProductsSuccess",
      payload: data.products,
    });
  } catch (error) {
    dispatch({
      type: "getallProductsFailure",
      payload: getApiErrorMessage(error, "Could not load products."),
    });
  }
};
