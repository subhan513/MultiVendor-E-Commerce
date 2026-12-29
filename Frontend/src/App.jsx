import { useEffect, useState } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { useSelector } from "react-redux";
import { ToastContainer } from "react-toastify";
import { Elements } from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";
import axios from "axios";
import "react-toastify/dist/ReactToastify.css";

import {
  Login,
  SignupPage,
  ActivationPage,
  HomePage,
  ProductsPage,
  BestSellingPage,
  EventsPage,
  ProfilePage,
  FAQsPage,
  ProductDetailPage,
  ShopCreatePage,
  SellerActivationPage,
  ShopLoginPage,
  CheckoutPage,
  PaymenetPage,
  OrderSuccessPage,
  OrdersDetailPage,
  TrackOrderPage,
  UserInboxPage,
} from "./routes/Routes.js";
import {
  ShopHomePage,
  ShopDashboardPage,
  ShopCreateProduct,
  ShopAllProducts,
  ShopCreateEvents,
  ShopAllEvents,
  ShopAllCoupons,
  ShopPreviewPage,
  ShopAllOrders,
  OrderDetailsPage,
  ShopAllRefunds,
  ShopSettingPage,
  ShopWihDrawMoneyPage,
  ShopInboxPage,
} from "./routes/ShopRoutes.js";
import {
  AdminDashboardPage,
  AdminDashboardUsers,
  AdminDashboardSellers,
  AdminDashboardOrders,
  AdminDashboardProducts,
  AdminDashboardEvents,
  AdminDashboardWithdraw,
} from "./routes/AdminRoutes.js";

import Store from "./redux/store";
import { loadUser, loadSeller } from "./redux/actions/user";
import { getAllProducts } from "./redux/actions/product.js";
import { getallevents } from "./redux/actions/event.js";
import ProtectedRoute from "./routes/ProtectedRoute";
import ShopProtectedRoute from "./routes/ShopProtectedRoute.jsx";
import ProtectedAdminRoute from "./routes/ProtectedAdminRoute.jsx";
import ScrollToTop from "./routes/ScrollToTop.jsx";
import { server } from "./server.js";

const App = () => {
  const [stripeApiKey, setStripeApikey] = useState("");

  const { isAuthenticated } = useSelector((state) => state.user);
  const { isSeller } = useSelector((state) => state.seller);

  useEffect(() => {
    Store.dispatch(loadUser());
    Store.dispatch(loadSeller());
    Store.dispatch(getAllProducts());
    Store.dispatch(getallevents());

    let cancelled = false;

    // A bare async call here produced an unhandled rejection whenever the
    // payment config endpoint was unreachable, which also prevented the rest
    // of the app from mounting cleanly.
    (async () => {
      try {
        const { data } = await axios.get(`${server}/payment/stripeapikey`);
        if (!cancelled && data?.stripeApikey) {
          setStripeApikey(data.stripeApikey);
        }
      } catch {
        // Checkout stays unavailable, but browsing must keep working.
        if (import.meta.env.DEV) {
          console.warn("Stripe publishable key unavailable; /payment disabled.");
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  // Build the Stripe instance once per key rather than on every render:
  // loadStripe() inside JSX re-injects Stripe.js on each re-render.
  const stripePromise = stripeApiKey ? loadStripe(stripeApiKey) : null;

  const paymentElement = (
    <ProtectedRoute>
      <PaymenetPage />
    </ProtectedRoute>
  );

  return (
    <BrowserRouter>
      <ScrollToTop />
      <Routes>
        {/* ---------------------------------------------- storefront */}
        <Route path="/" element={<HomePage />} />
        <Route
          path="/login"
          element={isAuthenticated ? <Navigate to="/" replace /> : <Login />}
        />
        <Route
          path="/sign-up"
          element={
            isAuthenticated ? <Navigate to="/" replace /> : <SignupPage />
          }
        />
        <Route path="/products" element={<ProductsPage />} />
        <Route path="/best-selling" element={<BestSellingPage />} />
        <Route path="/events" element={<EventsPage />} />
        <Route path="/faq" element={<FAQsPage />} />
        <Route path="/product/:id" element={<ProductDetailPage />} />
        <Route path="/order/success" element={<OrderSuccessPage />} />
        <Route
          path="/activation/:activation_token"
          element={<ActivationPage />}
        />
        <Route
          path="/seller/activation/:activation_token"
          element={<SellerActivationPage />}
        />

        {/* ------------------------------------------ customer-only */}
        <Route
          path="/checkout"
          element={
            <ProtectedRoute>
              <CheckoutPage />
            </ProtectedRoute>
          }
        />
        {/*
          The payment route previously lived in a second <Routes> block
          rendered above this one, so it only existed once the Stripe key had
          loaded and rendered nothing at all when the key failed. It now sits
          in the single route table, wrapped in <Elements> only when a key is
          actually available.
        */}
        <Route
          path="/payment"
          element={
            stripePromise ? (
              <Elements stripe={stripePromise}>{paymentElement}</Elements>
            ) : (
              paymentElement
            )
          }
        />
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <ProfilePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/inbox"
          element={
            <ProtectedRoute>
              <UserInboxPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/user/order/:id"
          element={
            <ProtectedRoute>
              <OrdersDetailPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/user/track/order/:id"
          element={
            <ProtectedRoute>
              <TrackOrderPage />
            </ProtectedRoute>
          }
        />

        {/* ------------------------------------------------- seller */}
        <Route path="/shop-create" element={<ShopCreatePage />} />
        <Route path="/shop-login" element={<ShopLoginPage />} />
        <Route path="/shop/preview/:id" element={<ShopPreviewPage />} />
        <Route
          path="/shop/:id"
          element={
            <ShopProtectedRoute isSeller={isSeller}>
              <ShopHomePage />
            </ShopProtectedRoute>
          }
        />
        <Route
          path="/dashboard"
          element={
            <ShopProtectedRoute isSeller={isSeller}>
              <ShopDashboardPage />
            </ShopProtectedRoute>
          }
        />
        <Route
          path="/dashboard-events"
          element={
            <ShopProtectedRoute isSeller={isSeller}>
              <ShopAllEvents />
            </ShopProtectedRoute>
          }
        />
        <Route
          path="/settings"
          element={
            <ShopProtectedRoute isSeller={isSeller}>
              <ShopSettingPage />
            </ShopProtectedRoute>
          }
        />
        <Route
          path="/dashboard-withdraw-money"
          element={
            <ShopProtectedRoute isSeller={isSeller}>
              <ShopWihDrawMoneyPage />
            </ShopProtectedRoute>
          }
        />
        <Route
          path="/dashboard-create-product"
          element={
            <ShopProtectedRoute isSeller={isSeller}>
              <ShopCreateProduct />
            </ShopProtectedRoute>
          }
        />
        <Route
          path="/dashboard-orders"
          element={
            <ShopProtectedRoute isSeller={isSeller}>
              <ShopAllOrders />
            </ShopProtectedRoute>
          }
        />
        <Route
          path="/dashboard-messages"
          element={
            <ShopProtectedRoute isSeller={isSeller}>
              <ShopInboxPage />
            </ShopProtectedRoute>
          }
        />
        <Route
          path="/order/:id"
          element={
            <ShopProtectedRoute isSeller={isSeller}>
              <OrderDetailsPage />
            </ShopProtectedRoute>
          }
        />
        <Route
          path="/dashboard-products"
          element={
            <ShopProtectedRoute isSeller={isSeller}>
              <ShopAllProducts />
            </ShopProtectedRoute>
          }
        />
        <Route
          path="/dashboard-create-event"
          element={
            <ShopProtectedRoute isSeller={isSeller}>
              <ShopCreateEvents />
            </ShopProtectedRoute>
          }
        />
        <Route
          path="/dashboard-coupons"
          element={
            <ShopProtectedRoute isSeller={isSeller}>
              <ShopAllCoupons />
            </ShopProtectedRoute>
          }
        />
        <Route
          path="/dashboard-refunds"
          element={
            <ShopProtectedRoute isSeller={isSeller}>
              <ShopAllRefunds />
            </ShopProtectedRoute>
          }
        />

        {/* -------------------------------------------------- admin */}
        <Route
          path="/admin/dashboard"
          element={
            <ProtectedAdminRoute>
              <AdminDashboardPage />
            </ProtectedAdminRoute>
          }
        />
        <Route
          path="/admin-users"
          element={
            <ProtectedAdminRoute>
              <AdminDashboardUsers />
            </ProtectedAdminRoute>
          }
        />
        <Route
          path="/admin-sellers"
          element={
            <ProtectedAdminRoute>
              <AdminDashboardSellers />
            </ProtectedAdminRoute>
          }
        />
        <Route
          path="/admin-orders"
          element={
            <ProtectedAdminRoute>
              <AdminDashboardOrders />
            </ProtectedAdminRoute>
          }
        />
        <Route
          path="/admin-products"
          element={
            <ProtectedAdminRoute>
              <AdminDashboardProducts />
            </ProtectedAdminRoute>
          }
        />
        <Route
          path="/admin-events"
          element={
            <ProtectedAdminRoute>
              <AdminDashboardEvents />
            </ProtectedAdminRoute>
          }
        />
        <Route
          path="/admin-withdraw-request"
          element={
            <ProtectedAdminRoute>
              <AdminDashboardWithdraw />
            </ProtectedAdminRoute>
          }
        />

        {/* Unknown URLs previously rendered a blank page. */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      <ToastContainer
        position="top-right"
        autoClose={4000}
        newestOnTop
        closeOnClick
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="colored"
      />
    </BrowserRouter>
  );
};

export default App;
