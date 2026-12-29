import React, { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useSelector } from "react-redux";
import Header from "../components/Layout/Header";
import Footer from "../components/Layout/Footer";
import styles from "../styles/styles";
import ProductGrid from "../components/Route/ProductGrid.jsx";
import ProductFilters from "../components/Route/ProductFilters.jsx";
import {
  applyProductFilters,
  catalogueProducts,
} from "../components/Route/storefront";
import { Button } from "../components/ui/index.jsx";

const ProductsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const categoryParam = searchParams.get("category") || "";
  const conditionParam = searchParams.get("condition") || "";
  const listingTypeParam = searchParams.get("type") || "";

  const { allProducts, loading } = useSelector((state) => state.product);

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState(categoryParam);
  const [sort, setSort] = useState("featured");
  const [condition, setCondition] = useState(conditionParam);
  const [warrantyOnly, setWarrantyOnly] = useState(false);
  const [listingType, setListingType] = useState(listingTypeParam);

  // Keep local state in step with the URL (header dropdown, back button…).
  useEffect(() => {
    setCategory(categoryParam);
  }, [categoryParam]);

  useEffect(() => {
    setCondition(conditionParam);
  }, [conditionParam]);

  useEffect(() => {
    setListingType(listingTypeParam);
  }, [listingTypeParam]);

  // Both live in the URL so a filtered listing can be linked to and shared.
  const syncParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    setSearchParams(next, { replace: true });
  };

  const handleCategoryChange = (value) => {
    setCategory(value);
    syncParam("category", value);
  };

  const handleConditionChange = (value) => {
    setCondition(value);
    syncParam("condition", value);
  };

  const handleListingTypeChange = (value) => {
    setListingType(value);
    syncParam("type", value);
  };

  // The denominator is the catalogue, not the raw collection: with no
  // filter applied the two numbers have to agree.
  const total = catalogueProducts(allProducts).length;
  const products = useMemo(
    () =>
      applyProductFilters(allProducts, {
        search,
        category,
        sort,
        condition,
        warrantyOnly,
        listingType,
      }),
    [
      allProducts,
      search,
      category,
      sort,
      condition,
      warrantyOnly,
      listingType,
    ],
  );

  const hasFilters = Boolean(
    search.trim() || category || condition || warrantyOnly || listingType,
  );

  return (
    <div className="flex min-h-dvh flex-col">
      <Header activeHeading={3} />

      <main className={`${styles.section} flex-1 py-8`}>
        <header className="mb-6">
          <h1 className="font-display text-2xl font-semibold tracking-tight text-ink-900 md:text-3xl">
            {category || "All products"}
          </h1>
          <p className="mt-1 text-sm text-ink-500">
            New and refurbished stock from every seller. Refurbished listings
            are graded against our published condition scale.
          </p>
        </header>

        <ProductFilters
          search={search}
          onSearchChange={setSearch}
          category={category}
          onCategoryChange={handleCategoryChange}
          sort={sort}
          onSortChange={setSort}
          condition={condition}
          onConditionChange={handleConditionChange}
          warrantyOnly={warrantyOnly}
          onWarrantyOnlyChange={setWarrantyOnly}
          listingType={listingType}
          onListingTypeChange={handleListingTypeChange}
          resultCount={products.length}
          totalCount={total}
        />

        <ProductGrid
          products={products}
          loading={loading}
          emptyTitle={hasFilters ? "No matching products" : "No products yet"}
          emptyDescription={
            hasFilters
              ? "Try a different search term, or relax the condition and warranty filters."
              : "Sellers haven't listed anything yet. Check back shortly."
          }
          emptyAction={
            hasFilters ? (
              <Button
                variant="secondary"
                onClick={() => {
                  setSearch("");
                  setSort("featured");
                  setWarrantyOnly(false);
                  setCategory("");
                  setCondition("");
                  setListingType("");
                  setSearchParams(new URLSearchParams(), { replace: true });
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
