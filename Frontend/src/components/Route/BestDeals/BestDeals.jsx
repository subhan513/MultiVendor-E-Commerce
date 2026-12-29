import React, { useMemo } from "react";
import { useSelector } from "react-redux";
import styles from "../../../styles/styles";
import { SectionHeading, Button } from "../../ui/index.jsx";
import ProductGrid from "../ProductGrid.jsx";
import { discountPercent, safeSold } from "../storefront";

/**
 * Top five genuinely discounted listings, falling back to best sellers when
 * nothing on the marketplace is marked down.
 *
 * A calm white band on purpose: the grading scale above it is the loud one, so
 * this section hands the page over to the product cards and gets out of the
 * way. The supporting line states which of the two orderings is on screen,
 * rather than promising markdowns that may not exist right now.
 *
 * The section never renders a bare gap: `ProductGrid` shows skeletons while the
 * catalogue is loading and an honest empty state once it has arrived empty.
 */
const BestDeals = () => {
  const { allProducts, loading } = useSelector((state) => state.product);

  const { data, hasDiscounts } = useMemo(() => {
    const list = Array.isArray(allProducts) ? allProducts.filter(Boolean) : [];

    const discounted = list
      .filter(
        (item) => discountPercent(item?.originalPrice, item?.discountPrice) > 0,
      )
      .sort(
        (a, b) =>
          discountPercent(b?.originalPrice, b?.discountPrice) -
          discountPercent(a?.originalPrice, a?.discountPrice),
      );

    const source =
      discounted.length > 0
        ? discounted
        : [...list].sort((a, b) => safeSold(b?.sold_out) - safeSold(a?.sold_out));

    return { data: source.slice(0, 5), hasDiscounts: discounted.length > 0 };
  }, [allProducts]);

  return (
    <section
      className="border-b border-ink-200/70 bg-white"
      aria-label="Best deals"
    >
      <div className={`${styles.section} py-14 md:py-20`}>
        <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-accent-600">
          Price drops
        </p>
        <SectionHeading
          title="Best deals"
          subtitle={
            hasDiscounts
              ? "The steepest markdowns against original price, across every store."
              : "Nothing is marked down right now, so these are the listings selling fastest."
          }
          action={
            <Button to="/best-selling" variant="secondary" size="sm">
              See best sellers
            </Button>
          }
        />
        <ProductGrid
          products={data}
          loading={loading}
          skeletonCount={5}
          emptyTitle="No listings to discount yet"
          emptyDescription="Sellers set their own prices. As soon as a listing is priced below its original price, the biggest drops appear here."
          emptyAction={
            <Button to="/products" variant="secondary">
              Browse the catalogue
            </Button>
          }
        />
      </div>
    </section>
  );
};

export default BestDeals;
