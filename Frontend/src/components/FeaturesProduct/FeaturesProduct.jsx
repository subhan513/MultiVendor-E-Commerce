import React, { useMemo } from "react";
import { useSelector } from "react-redux";
import styles from "../../styles/styles";
import { SectionHeading, Button } from "../ui/index.jsx";
import ProductGrid from "../Route/ProductGrid.jsx";
import { safeRating, safeSold } from "../Route/storefront";

/**
 * The main catalogue shelf: the ten highest-rated live listings, ties broken by
 * units sold. Data always comes from redux — never from the old static
 * fixtures — and the supporting line describes the ordering that the code
 * actually applies rather than claiming an editorial selection nobody makes.
 *
 * This is the section that owns the catalogue-is-empty message for the whole
 * page, which is why its empty state is the one that invites a visitor to open
 * a store.
 */
const FeaturesProduct = () => {
  const { allProducts, loading } = useSelector((state) => state.product);

  const featured = useMemo(() => {
    const list = Array.isArray(allProducts) ? allProducts.filter(Boolean) : [];
    return [...list]
      .sort((a, b) => {
        const byRating = safeRating(b?.ratings) - safeRating(a?.ratings);
        if (byRating !== 0) return byRating;
        return safeSold(b?.sold_out) - safeSold(a?.sold_out);
      })
      .slice(0, 10);
  }, [allProducts]);

  return (
    <section className="bg-white" aria-label="Top rated listings">
      <div className={`${styles.section} py-14 md:py-20`}>
        <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-brand-600">
          The catalogue
        </p>
        <SectionHeading
          title="Top rated listings"
          subtitle="Ordered by the rating buyers left, then by how many have sold."
          action={
            <Button to="/products" variant="secondary" size="sm">
              View all listings
            </Button>
          }
        />
        <ProductGrid
          products={featured}
          loading={loading}
          emptyTitle="Nothing listed yet"
          emptyDescription="No shop has published a listing so far. If you have stock to sell — refurbished devices or brand-new goods — this is where it would appear."
          emptyAction={
            <Button to="/shop-create" variant="primary">
              Open a store on Shopo
            </Button>
          }
        />
      </div>
    </section>
  );
};

export default FeaturesProduct;
