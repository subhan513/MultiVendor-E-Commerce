import React from "react";
import { useNavigate } from "react-router-dom";
import { onImageError } from "../Route/storefront";

/**
 * Category dropdown used by the header.
 *
 * Prop name `categoreisData` is kept (historical spelling) because Header
 * passes it by that name.
 */
const DropDownData = ({ categoreisData, setDropDown }) => {
  const navigate = useNavigate();

  const submitHandle = (category) => {
    setDropDown(false);
    navigate(`/products?category=${encodeURIComponent(category.title)}`);
  };

  return (
    <ul className="absolute z-20 w-[270px] overflow-hidden rounded-b-2xl border border-ink-200/70 border-t-0 bg-white py-2 shadow-float">
      {categoreisData?.map((category) => (
        <li key={category.id ?? category.title}>
          <button
            type="button"
            onClick={() => submitHandle(category)}
            className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm font-medium text-ink-700 transition hover:bg-brand-50 hover:text-brand-700"
          >
            <img
              src={category.image_Url}
              onError={onImageError}
              alt=""
              aria-hidden="true"
              loading="lazy"
              className="h-6 w-6 shrink-0 select-none object-contain"
            />
            <span className="capitalize">{category.title}</span>
          </button>
        </li>
      ))}
    </ul>
  );
};

export default DropDownData;
