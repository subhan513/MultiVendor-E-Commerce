import React from "react";
import { AiFillStar, AiOutlineStar } from "react-icons/ai";
import { BsStarHalf } from "react-icons/bs";
import { safeRating } from "../Route/storefront";

/**
 * Read-only star rating. Guarded so missing / NaN ratings render as 0 stars
 * rather than blowing up the surrounding card.
 */
const Ratings = ({ rating, size = 18, className = "" }) => {
  const value = safeRating(rating);
  const stars = [];

  for (let i = 1; i <= 5; i++) {
    if (i <= value) {
      stars.push(<AiFillStar key={i} size={size} className="text-amber-400" />);
    } else if (i === Math.ceil(value) && !Number.isInteger(value)) {
      stars.push(<BsStarHalf key={i} size={size - 3} className="text-amber-400" />);
    } else {
      stars.push(<AiOutlineStar key={i} size={size} className="text-ink-300" />);
    }
  }

  return (
    <div
      className={`flex items-center gap-0.5 ${className}`}
      role="img"
      aria-label={`Rated ${value.toFixed(1)} out of 5`}
    >
      {stars}
    </div>
  );
};

export default Ratings;
