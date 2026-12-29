import React, { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useParams } from "react-router-dom";
import { format } from "timeago.js";
import ProductCard from "../Route/ProductCard/ProductCard";
import Ratings from "../ProductDetails/Ratings";
import { getAllProductsShop } from "../../redux/actions/product";
import { catalogueProducts } from "../Route/storefront";
import { getAllevents } from "../../redux/actions/event";
import { Button, Card, EmptyState, ProductCardSkeleton, cx } from "../ui";
import { Avatar } from "../Shop/dashboardUi";

const TABS = [
  { id: 1, label: "Shop Products" },
  { id: 2, label: "Running Events" },
  { id: 3, label: "Shop Reviews" },
];

const ShopProfileData = ({ isOwner }) => {
  const dispatch = useDispatch();
  const { id } = useParams();
  const [active, setActive] = useState(1);

  const { products, isLoading } = useSelector((state) => state.product);
  const { events } = useSelector((state) => state.events);

  // Both lists belong to the shop in the URL. Reading `seller._id` here used
  // to throw for signed-out visitors on /shop/preview/:id.
  useEffect(() => {
    if (!id) return;
    dispatch(getAllProductsShop(id));
    dispatch(getAllevents(id));
  }, [dispatch, id]);

  // A shop's public page is part of the storefront, so it shows what the rest
  // of the storefront shows: listings that belong to one of the departments
  // this marketplace sells. A seller who still has stock from before the
  // catalogue narrowed sees it in their own dashboard, where they can edit or
  // remove it, but a shopper is not shown a product this marketplace does not
  // deal in.
  const productList = useMemo(() => catalogueProducts(products), [products]);
  const eventList = useMemo(
    () => (Array.isArray(events) ? events : []),
    [events],
  );
  const allReviews = useMemo(
    () =>
      productList.flatMap((item) =>
        Array.isArray(item?.reviews) ? item.reviews : [],
      ),
    [productList],
  );

  const grid =
    "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5";

  return (
    <div className="w-full">
      <div className="flex items-center justify-between gap-4 flex-wrap mb-5">
        <div
          role="tablist"
          aria-label="Shop sections"
          className="flex items-center gap-1 bg-white rounded-xl p-1 border border-ink-200/70 shadow-soft overflow-x-auto scrollbar-none"
        >
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active === tab.id}
              onClick={() => setActive(tab.id)}
              className={cx(
                "px-4 py-2 rounded-lg text-sm font-semibold whitespace-nowrap transition",
                active === tab.id
                  ? "bg-brand-600 text-white shadow-soft"
                  : "text-ink-600 hover:bg-ink-100",
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {isOwner && (
          <Button to="/dashboard" size="sm">
            Go to dashboard
          </Button>
        )}
      </div>

      {active === 1 &&
        (isLoading && productList.length === 0 ? (
          <div className={grid}>
            {Array.from({ length: 4 }).map((_, index) => (
              <ProductCardSkeleton key={index} />
            ))}
          </div>
        ) : productList.length === 0 ? (
          <Card>
            <EmptyState
              title="No products yet"
              description="This shop hasn't listed any products."
              action={
                isOwner ? (
                  <Button to="/dashboard-create-product">Create product</Button>
                ) : null
              }
            />
          </Card>
        ) : (
          <div className={grid}>
            {productList.map((item) => (
              <ProductCard data={item} key={item?._id} />
            ))}
          </div>
        ))}

      {active === 2 &&
        (eventList.length === 0 ? (
          <Card>
            <EmptyState
              title="No running events"
              description="This shop has no active events right now."
              action={
                isOwner ? (
                  <Button to="/dashboard-create-event">Create event</Button>
                ) : null
              }
            />
          </Card>
        ) : (
          <div className={grid}>
            {eventList.map((item) => (
              <ProductCard data={item} key={item?._id} isShop isEvent />
            ))}
          </div>
        ))}

      {active === 3 &&
        (allReviews.length === 0 ? (
          <Card>
            <EmptyState
              title="No reviews yet"
              description="Reviews customers leave on this shop's products appear here."
            />
          </Card>
        ) : (
          <Card className="divide-y divide-ink-200/70">
            {allReviews.map((item, index) => (
              <div
                key={item?._id || `${item?.user?._id || "review"}-${index}`}
                className="flex gap-4 p-5"
              >
                <Avatar
                  src={item?.user?.avatar?.url}
                  name={item?.user?.name}
                  size={44}
                />
                <div className="flex-1 min-w-0">
                  <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-3">
                    <h4 className="font-semibold text-ink-900">
                      {item?.user?.name || "Customer"}
                    </h4>
                    <Ratings rating={Number(item?.rating) || 0} />
                  </div>
                  <p className="text-sm text-ink-600 mt-2 leading-relaxed">
                    {item?.comment || item?.message || "No comment left."}
                  </p>
                  {item?.createdAt && (
                    <p className="text-xs text-ink-400 mt-1.5">
                      {format(item.createdAt)}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </Card>
        ))}
    </div>
  );
};

export default ShopProfileData;
