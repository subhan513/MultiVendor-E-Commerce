import { useSelector } from "react-redux";
import { Navigate, useLocation } from "react-router-dom";
import Loader from "../components/Layout/Loader";

/**
 * Gate for customer-only routes.
 *
 * The auth check must wait for `loadUser` to settle. Reading `isAuthenticated`
 * on the first render — while the request is still in flight — reported false
 * for a signed-in user and bounced them to /login on every page refresh.
 */
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useSelector((state) => state.user);
  const location = useLocation();

  if (loading) {
    return <Loader />;
  }

  if (!isAuthenticated) {
    // Remember where they were headed so sign-in can return them there.
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
};

export default ProtectedRoute;
