import React from "react";
import { AiOutlineSearch } from "react-icons/ai";
import { categoriesData } from "../../static/data";
import { SORT_OPTIONS } from "./storefront";

/**
 * Listing toolbar: live search, category filter and sort. Every control is
 * wired to real state by the parent page — none of them are decorative.
 */
const ProductFilters = ({
  search,
  onSearchChange,
  category,
  onCategoryChange,
  sort,
  onSortChange,
  resultCount,
  totalCount,
  sortOptions = SORT_OPTIONS,
}) => (
  <div className="mb-6 rounded-2xl border border-ink-200/70 bg-white p-4 shadow-soft">
    <div className="grid gap-3 md:grid-cols-[1.6fr_1fr_1fr]">
      <div>
        <label htmlFor="product-search" className="sr-only">
          Search products
        </label>
        <div className="relative">
          <AiOutlineSearch
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-400"
            size={18}
          />
          <input
            id="product-search"
            type="search"
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search products, brands or stores"
            className="h-11 w-full rounded-xl border border-ink-200 bg-white pl-10 pr-3 text-sm text-ink-800 placeholder-ink-400 shadow-soft transition focus:border-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-500/15"
          />
        </div>
      </div>

      <div>
        <label htmlFor="product-category" className="sr-only">
          Filter by category
        </label>
        <select
          id="product-category"
          value={category}
          onChange={(event) => onCategoryChange(event.target.value)}
          className="h-11 w-full cursor-pointer rounded-xl border border-ink-200 bg-white px-3 text-sm text-ink-800 shadow-soft transition focus:border-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-500/15"
        >
          <option value="">All categories</option>
          {categoriesData?.map((item) => (
            <option key={item.id ?? item.title} value={item.title}>
              {item.title}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="product-sort" className="sr-only">
          Sort products
        </label>
        <select
          id="product-sort"
          value={sort}
          onChange={(event) => onSortChange(event.target.value)}
          className="h-11 w-full cursor-pointer rounded-xl border border-ink-200 bg-white px-3 text-sm text-ink-800 shadow-soft transition focus:border-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-500/15"
        >
          {sortOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>
    </div>

    <p className="mt-3 text-sm text-ink-500" aria-live="polite">
      Showing <span className="font-semibold text-ink-800">{resultCount}</span>
      {typeof totalCount === "number" && totalCount !== resultCount
        ? ` of ${totalCount}`
        : ""}{" "}
      product{resultCount === 1 ? "" : "s"}
      {category ? ` in “${category}”` : ""}
      {search?.trim() ? ` matching “${search.trim()}”` : ""}
    </p>
  </div>
);

export default ProductFilters;
