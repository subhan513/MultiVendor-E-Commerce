import React, { useMemo } from "react";
import { useSelector } from "react-redux";
import styles from "../../styles/styles";
import { SectionHeading, Button } from "../ui/index.jsx";
import ProductGrid from "../Route/ProductGrid.jsx";
import { safeRating, safeSold } from "../Route/storefront";

/**
 * Featured products: the ten best-rated / best-selling live listings.
 * Data always comes from redux — never from the old static fixtures.
 */
const FeaturesProduct = () => {
  const { allProducts, loading } = useSelector((state) => state.product);

  const featured = useMemo(() => {
    const list = Array.isArray(allProducts) ? [...allProducts] : [];
    return list
      .sort((a, b) => {
        const byRating = safeRating(b?.ratings) - safeRating(a?.ratings);
        if (byRating !== 0) return byRating;
        return safeSold(b?.sold_out) - safeSold(a?.sold_out);
      })
      .slice(0, 10);
  }, [allProducts]);

  return (
    <section className={`${styles.section} mb-12`} aria-labelledby="featured">
      <SectionHeading
        title="Featured products"
        subtitle="Hand-picked listings with the strongest reviews this week."
        action={
          <Button to="/products" variant="secondary" size="sm">
            View all products
          </Button>
        }
      />
      <div id="featured">
        <ProductGrid
          products={featured}
          loading={loading}
          emptyTitle="No products yet"
          emptyDescription="Sellers haven't listed anything yet. Check back shortly."
          emptyAction={
            <Button to="/shop-create" variant="primary">
              Open your store
            </Button>
          }
        />
      </div>
    </section>
  );
};

export default FeaturesProduct;
