import React, { useEffect } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";

import ShopLogin from "../../components/ShopLogin/ShopLogin.jsx";

const ShopLoginPage = () => {
  const { isSeller } = useSelector((state) => state.seller);
  const navigate = useNavigate();

  // Skip the form entirely when the seller session is already live.
  useEffect(() => {
    if (isSeller === true) {
      navigate("/dashboard", { replace: true });
    }
  }, [isSeller, navigate]);

  return <ShopLogin />;
};

export default ShopLoginPage;
