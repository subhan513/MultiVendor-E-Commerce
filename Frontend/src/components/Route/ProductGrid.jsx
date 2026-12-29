import React from "react";
import { ProductCardSkeleton, EmptyState, Button } from "../ui/index.jsx";
import ProductCard from "./ProductCard/ProductCard.jsx";

const GRID =
  "grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 md:gap-5 lg:grid-cols-4 xl:grid-cols-5";

const BoxIcon = () => (
  <svg viewBox="0 0 24 24" width="28" height="28" fill="none" aria-hidden="true">
    <path
      d="M3.5 7.5 12 3l8.5 4.5v9L12 21l-8.5-4.5v-9Z"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
    <path d="m3.5 7.5 8.5 4.5 8.5-4.5M12 12v9" stroke="currentColor" strokeWidth="1.6" />
  </svg>
);

/**
 * One responsive product grid for every listing surface: 2 columns on phones,
 * 3 at md, 4 at lg and 5 at xl, with equal-height cards.
 *
 * Renders skeletons while `loading` is true and an empty state only once the
 * data has genuinely arrived and is empty.
 */
const ProductGrid = ({
  products,
  loading = false,
  isEvent = false,
  skeletonCount = 10,
  emptyTitle = "No products found",
  emptyDescription = "Try a different category or clear your filters.",
  emptyAction,
}) => {
  if (loading) {
    return (
      <div className={GRID} aria-busy="true" aria-live="polite">
        {Array.from({ length: skeletonCount }).map((_, index) => (
          <ProductCardSkeleton key={`product-skeleton-${index}`} />
        ))}
      </div>
    );
  }

  const list = Array.isArray(products) ? products.filter(Boolean) : [];

  if (list.length === 0) {
    return (
      <EmptyState
        icon={<BoxIcon />}
        title={emptyTitle}
        description={emptyDescription}
        action={
          emptyAction ?? (
            <Button to="/products" variant="primary">
              Browse all products
            </Button>
          )
        }
      />
    );
  }

  return (
    <div className={GRID}>
      {list.map((product, index) => (
        <ProductCard
          key={product._id ?? `product-${index}`}
          data={product}
          isEvent={isEvent}
        />
      ))}
    </div>
  );
};

export default ProductGrid;
