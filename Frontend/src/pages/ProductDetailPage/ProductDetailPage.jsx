import React, { useEffect, useMemo } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { useSelector } from "react-redux";
import Header from "../../components/Layout/Header";
import Footer from "../../components/Layout/Footer";
import Loader from "../../components/Layout/Loader";
import ProductDetails from "../../components/ProductDetails/ProductDetails.jsx";
import Suggested from "./Suggested.jsx";
import { Button, EmptyState } from "../../components/ui/index.jsx";

const ProductDetailPage = () => {
  const { allProducts, loading } = useSelector((state) => state.product);
  const { allevents, eventLoading } = useSelector((state) => state.events);
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const isEvent = searchParams.get("isEvents") !== null;

  const data = useMemo(() => {
    const source = isEvent ? allevents : allProducts;
    if (!Array.isArray(source)) return null;
    return source.find((item) => item?._id === id) ?? null;
  }, [allProducts, allevents, id, isEvent]);

  // Land at the top of a freshly opened product.
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [id]);

  const isLoading = isEvent ? Boolean(eventLoading) : Boolean(loading);

  return (
    <div className="flex min-h-dvh flex-col">
      <Header />

      <main className="flex-1">
        {isLoading && !data ? (
          <Loader label="Loading product…" />
        ) : data ? (
          <>
            <ProductDetails data={data} />
            <Suggested data={data} />
          </>
        ) : (
          <EmptyState
            title="Product not found"
            description="This listing may have been removed by the seller."
            action={
              <Button to="/products" variant="primary">
                Browse products
              </Button>
            }
            className="py-24"
          />
        )}
      </main>

      <Footer />
    </div>
  );
};

export default ProductDetailPage;
