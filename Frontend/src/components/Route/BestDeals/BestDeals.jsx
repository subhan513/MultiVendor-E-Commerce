import React, { useMemo } from "react";
import { useSelector } from "react-redux";
import styles from "../../../styles/styles";
import { SectionHeading, Button } from "../../ui/index.jsx";
import ProductGrid from "../ProductGrid.jsx";
import { discountPercent, safeSold } from "../storefront";

/**
 * Top five genuinely discounted products, falling back to best sellers when
 * nothing on the marketplace is marked down.
 */
const BestDeals = () => {
  const { allProducts, loading } = useSelector((state) => state.product);

  const data = useMemo(() => {
    const list = Array.isArray(allProducts) ? allProducts : [];

    const discounted = list
      .filter((item) => discountPercent(item?.originalPrice, item?.discountPrice) > 0)
      .sort(
        (a, b) =>
          discountPercent(b?.originalPrice, b?.discountPrice) -
          discountPercent(a?.originalPrice, a?.discountPrice),
      );

    const source =
      discounted.length > 0
        ? discounted
        : [...list].sort((a, b) => safeSold(b?.sold_out) - safeSold(a?.sold_out));

    return source.slice(0, 5);
  }, [allProducts]);

  if (!loading && data.length === 0) return null;

  return (
    <section className={`${styles.section} mb-12`} aria-labelledby="best-deals">
      <SectionHeading
        title="Best deals"
        subtitle="The biggest markdowns across every store, refreshed daily."
        action={
          <Button to="/best-selling" variant="secondary" size="sm">
            See best sellers
          </Button>
        }
      />
      <div id="best-deals">
        <ProductGrid products={data} loading={loading} skeletonCount={5} />
      </div>
    </section>
  );
};

export default BestDeals;
