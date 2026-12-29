import React, { useMemo } from "react";
import { useSelector } from "react-redux";
import styles from "../../styles/styles";
import ProductGrid from "../../components/Route/ProductGrid.jsx";
import { SectionHeading } from "../../components/ui/index.jsx";
import { catalogueProducts } from "../../components/Route/storefront";

/** Related products from the same category, excluding the one being viewed. */
const Suggested = ({ data }) => {
  const { allProducts, loading } = useSelector((state) => state.product);

  const related = useMemo(() => {
    const list = catalogueProducts(allProducts);
    const category = String(data?.category ?? "").trim().toLowerCase();
    if (!category) return [];
    return list
      .filter(
        (item) =>
          item?._id !== data?._id &&
          String(item?.category ?? "").trim().toLowerCase() === category,
      )
      .slice(0, 10);
  }, [allProducts, data?.category, data?._id]);

  if (!data) return null;
  if (!loading && related.length === 0) return null;

  return (
    <section className={`${styles.section} pb-12`} aria-labelledby="related">
      <SectionHeading
        title="Related products"
        subtitle={`More from ${data?.category || "this category"}`}
      />
      <div id="related">
        <ProductGrid products={related} loading={loading} skeletonCount={5} />
      </div>
    </section>
  );
};

export default Suggested;
