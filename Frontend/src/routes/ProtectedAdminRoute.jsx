import { useSelector } from "react-redux";
import { Navigate } from "react-router-dom";
import Loader from "../components/Layout/Loader";

/**
 * Gate for admin-only routes.
 *
 * The previous implementation had no `else` for the loading branch, so it
 * returned `undefined` while auth was resolving — React rendered nothing and
 * the admin pages looked like a blank screen.
 */
const ProtectedAdminRoute = ({ children }) => {
  const { loading, isAuthenticated, user } = useSelector(
    (state) => state.user,
  );

  if (loading) {
    return <Loader />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Guard the role read: `user` can still be null right after a failed load.
  if (user?.role !== "Admin") {
    return <Navigate to="/" replace />;
  }

  return children;
};

export default ProtectedAdminRoute;
