import React from "react";
import { AiOutlineSearch } from "react-icons/ai";
import { categoriesData } from "../../static/data";
import {
  CONDITION_FILTER_OPTIONS,
  LISTING_TYPE_FILTER_OPTIONS,
  SORT_OPTIONS,
} from "./storefront";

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
  // Condition and warranty are the two disclosures a refurbished buyer shops
  // on, so they are first-class controls rather than product-page detail.
  condition = "",
  onConditionChange,
  warrantyOnly = false,
  onWarrantyOnlyChange,
  // Sellers carry mixed inventory, so a shopper has to be able to say
  // whether they want pre-owned stock, new stock or both.
  listingType = "",
  onListingTypeChange,
  resultCount,
  totalCount,
  sortOptions = SORT_OPTIONS,
}) => {
  const conditionSummary = CONDITION_FILTER_OPTIONS.find(
    (option) => option.value && option.value === condition,
  )?.label;

  const listingSummary = LISTING_TYPE_FILTER_OPTIONS.find(
    (option) => option.value && option.value === listingType,
  )?.label;

  // Grouped so the eighteen departments do not read as one flat wall.
  // Order follows the data, so the refurbished group stays first.
  const categoryGroups = (
    Array.isArray(categoriesData) ? categoriesData : []
  ).reduce((groups, item) => {
    const key = item?.group || "Other";
    const existing = groups.find(([name]) => name === key);
    if (existing) existing[1].push(item);
    else groups.push([key, [item]]);
    return groups;
  }, []);

  return (
  <div className="mb-6 rounded-2xl border border-ink-200/70 bg-white p-4 shadow-soft">
    <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-[1.6fr_repeat(4,1fr)]">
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
            placeholder="Search refurbished phones, laptops, consoles…"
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
          {categoryGroups.map(([group, items]) => (
            <optgroup key={group} label={group}>
              {items.map((item) => (
                <option key={item.id ?? item.title} value={item.title}>
                  {item.title}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
      </div>

      {onListingTypeChange && (
        <div>
          <label htmlFor="product-listing-type" className="sr-only">
            Filter by new or refurbished
          </label>
          <select
            id="product-listing-type"
            value={listingType}
            onChange={(event) => onListingTypeChange(event.target.value)}
            className="h-11 w-full cursor-pointer rounded-xl border border-ink-200 bg-white px-3 text-sm text-ink-800 shadow-soft transition focus:border-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-500/15"
          >
            {LISTING_TYPE_FILTER_OPTIONS.map((option) => (
              <option key={option.value || "any"} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      )}

      {onConditionChange && (
        <div>
          <label htmlFor="product-condition" className="sr-only">
            Filter by condition grade
          </label>
          <select
            id="product-condition"
            value={condition}
            onChange={(event) => onConditionChange(event.target.value)}
            className="h-11 w-full cursor-pointer rounded-xl border border-ink-200 bg-white px-3 text-sm text-ink-800 shadow-soft transition focus:border-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-500/15"
          >
            {CONDITION_FILTER_OPTIONS.map((option) => (
              <option key={option.value || "any"} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      )}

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

    <div className="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
      <p className="text-sm text-ink-500" aria-live="polite">
        Showing <span className="font-semibold text-ink-800">{resultCount}</span>
        {typeof totalCount === "number" && totalCount !== resultCount
          ? ` of ${totalCount}`
          : ""}{" "}
        product{resultCount === 1 ? "" : "s"}
        {category ? ` in “${category}”` : ""}
        {listingSummary ? ` · ${listingSummary}` : ""}
        {conditionSummary ? ` graded ${conditionSummary}` : ""}
        {warrantyOnly ? " with a warranty" : ""}
        {search?.trim() ? ` matching “${search.trim()}”` : ""}
      </p>

      {onWarrantyOnlyChange && (
        <label
          htmlFor="product-warranty-only"
          className="inline-flex cursor-pointer select-none items-center gap-2 text-sm text-ink-600"
        >
          <input
            id="product-warranty-only"
            type="checkbox"
            checked={warrantyOnly}
            onChange={(event) => onWarrantyOnlyChange(event.target.checked)}
            className="h-4 w-4 cursor-pointer rounded border-ink-300 text-brand-600 accent-brand-600 focus:ring-2 focus:ring-brand-500/40"
          />
          Warranty-backed only
        </label>
      )}
      </div>
    </div>
  );
};

export default ProductFilters;
