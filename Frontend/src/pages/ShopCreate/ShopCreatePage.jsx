import React, { useEffect } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";

import ShopCreate from "../../components/ShopCreate/ShopCreate.jsx";

const ShopCreatePage = () => {
  const { isSeller } = useSelector((state) => state.seller);
  const navigate = useNavigate();

  // An already signed-in seller has no business on the sign-up screen.
  useEffect(() => {
    if (isSeller === true) {
      navigate("/dashboard", { replace: true });
    }
  }, [isSeller, navigate]);

  return <ShopCreate />;
};

export default ShopCreatePage;
