import React, { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useSelector } from "react-redux";
import Header from "../components/Layout/Header";
import Footer from "../components/Layout/Footer";
import styles from "../styles/styles";
import ProductGrid from "../components/Route/ProductGrid.jsx";
import ProductFilters from "../components/Route/ProductFilters.jsx";
import { applyProductFilters } from "../components/Route/storefront";
import { Button } from "../components/ui/index.jsx";

const ProductsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const categoryParam = searchParams.get("category") || "";

  const { allProducts, loading } = useSelector((state) => state.product);

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState(categoryParam);
  const [sort, setSort] = useState("featured");

  // Keep local state in step with the URL (header dropdown, back button…).
  useEffect(() => {
    setCategory(categoryParam);
  }, [categoryParam]);

  const handleCategoryChange = (value) => {
    setCategory(value);
    const next = new URLSearchParams(searchParams);
    if (value) next.set("category", value);
    else next.delete("category");
    setSearchParams(next, { replace: true });
  };

  const total = Array.isArray(allProducts) ? allProducts.length : 0;
  const products = useMemo(
    () => applyProductFilters(allProducts, { search, category, sort }),
    [allProducts, search, category, sort],
  );

  const hasFilters = Boolean(search.trim() || category);

  return (
    <div className="flex min-h-dvh flex-col">
      <Header activeHeading={3} />

      <main className={`${styles.section} flex-1 py-8`}>
        <header className="mb-6">
          <h1 className="font-display text-2xl font-semibold tracking-tight text-ink-900 md:text-3xl">
            {category || "All products"}
          </h1>
          <p className="mt-1 text-sm text-ink-500">
            Everything listed by our sellers, in one place.
          </p>
        </header>

        <ProductFilters
          search={search}
          onSearchChange={setSearch}
          category={category}
          onCategoryChange={handleCategoryChange}
          sort={sort}
          onSortChange={setSort}
          resultCount={products.length}
          totalCount={total}
        />

        <ProductGrid
          products={products}
          loading={loading}
          emptyTitle={hasFilters ? "No matching products" : "No products yet"}
          emptyDescription={
            hasFilters
              ? "Try a different search term or clear the category filter."
              : "Sellers haven't listed anything yet. Check back shortly."
          }
          emptyAction={
            hasFilters ? (
              <Button
                variant="secondary"
                onClick={() => {
                  setSearch("");
                  handleCategoryChange("");
                  setSort("featured");
                }}
              >
                Clear filters
              </Button>
            ) : undefined
          }
        />
      </main>

      <Footer />
    </div>
  );
};

export default ProductsPage;
