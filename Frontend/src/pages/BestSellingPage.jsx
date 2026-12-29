import React, { useMemo, useState } from "react";
import { useSelector } from "react-redux";
import Header from "../components/Layout/Header";
import Footer from "../components/Layout/Footer";
import styles from "../styles/styles";
import ProductGrid from "../components/Route/ProductGrid.jsx";
import ProductFilters from "../components/Route/ProductFilters.jsx";
import { Button } from "../components/ui/index.jsx";
import { applyProductFilters, safeSold } from "../components/Route/storefront";

const BestSellingPage = () => {
  const { allProducts, loading } = useSelector((state) => state.product);

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [sort, setSort] = useState("best-selling");
  const [condition, setCondition] = useState("");
  const [warrantyOnly, setWarrantyOnly] = useState(false);
  const [listingType, setListingType] = useState("");

  const products = useMemo(() => {
    // Only products that have actually sold belong on this page.
    const sellers = (Array.isArray(allProducts) ? allProducts : []).filter(
      (item) => safeSold(item?.sold_out) > 0,
    );
    const source = sellers.length > 0 ? sellers : allProducts;
    return applyProductFilters(source, {
      search,
      category,
      sort,
      condition,
      warrantyOnly,
      listingType,
    });
  }, [
    allProducts,
    search,
    category,
    sort,
    condition,
    warrantyOnly,
    listingType,
  ]);

  const hasFilters = Boolean(
    search.trim() || category || condition || warrantyOnly || listingType,
  );

  return (
    <div className="flex min-h-dvh flex-col">
      <Header activeHeading={2} />

      <main className={`${styles.section} flex-1 py-8`}>
        <header className="mb-6">
          <h1 className="font-display text-2xl font-semibold tracking-tight text-ink-900 md:text-3xl">
            Best selling
          </h1>
          <p className="mt-1 text-sm text-ink-500">
            What shoppers are buying most across the marketplace right now.
          </p>
        </header>

        <ProductFilters
          search={search}
          onSearchChange={setSearch}
          category={category}
          onCategoryChange={setCategory}
          sort={sort}
          onSortChange={setSort}
          condition={condition}
          onConditionChange={setCondition}
          warrantyOnly={warrantyOnly}
          onWarrantyOnlyChange={setWarrantyOnly}
          listingType={listingType}
          onListingTypeChange={setListingType}
          resultCount={products.length}
        />

        <ProductGrid
          products={products}
          loading={loading}
          emptyTitle={hasFilters ? "No matching products" : "Nothing sold yet"}
          emptyDescription={
            hasFilters
              ? "Try a different search term or category."
              : "As soon as orders come in, the top sellers will appear here."
          }
          emptyAction={
            hasFilters ? (
              <Button
                variant="secondary"
                onClick={() => {
                  setSearch("");
                  setCategory("");
                  setCondition("");
                  setWarrantyOnly(false);
                  setListingType("");
                  setSort("best-selling");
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

export default BestSellingPage;
