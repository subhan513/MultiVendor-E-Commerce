import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";
import { server } from "../../server";
import { getAllProductsShop } from "../../redux/actions/product";
import { getApiErrorMessage } from "../../utils/apiError";
import { Button, Skeleton } from "../ui";
import {
  Avatar,
} from "../Shop/dashboardUi";
import { formatDate } from "../Shop/dashboardFormat";
import { verificationState } from "../../static/refurbished";

const Stat = ({ label, value }) => (
  <div className="flex items-center justify-between gap-4 py-2.5 border-b border-ink-200/70 last:border-0">
    <dt className="text-sm text-ink-500">{label}</dt>
    <dd className="text-sm font-medium text-ink-800 text-right max-w-[60%] break-words">
      {value}
    </dd>
  </div>
);

const ShopInfo = ({ isOwner }) => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { id } = useParams();
  const { products } = useSelector((state) => state.product);

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loggingOut, setLoggingOut] = useState(false);

  // Load the *viewed* shop's products — using the logged-in seller's id here
  // showed the wrong catalogue (and crashed when signed out).
  useEffect(() => {
    if (!id) return;
    dispatch(getAllProductsShop(id));
  }, [dispatch, id]);

  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    setLoading(true);

    axios
      .get(`${server}/shop/get-shop-info/${id}`)
      .then((res) => {
        if (cancelled) return;
        setData(res.data?.shop || null);
      })
      .catch((error) => {
        if (cancelled) return;
        setData(null);
        toast.error(getApiErrorMessage(error, "Could not load this shop."));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  const logoutHandler = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      const { data: response } = await axios.get(`${server}/shop/shop-logout`, {
        withCredentials: true,
      });
      toast.success(response?.message || "Signed out of your shop.");
      dispatch({ type: "sellerLogout" });
      navigate("/shop-login", { replace: true });
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Could not sign you out."));
    } finally {
      setLoggingOut(false);
    }
  };

  const verification = verificationState(data?.verificationStatus);
  const productList = Array.isArray(products) ? products : [];
  const reviews = productList.flatMap((product) =>
    Array.isArray(product?.reviews) ? product.reviews : [],
  );
  const totalRatings = reviews.reduce(
    (acc, review) => acc + (Number(review?.rating) || 0),
    0,
  );
  const avgRating = reviews.length ? totalRatings / reviews.length : 0;

  if (loading) {
    return (
      <div className="p-5 space-y-4">
        <Skeleton className="w-28 h-28 rounded-full mx-auto" />
        <Skeleton className="h-5 w-2/3 mx-auto" />
        <Skeleton className="h-16 w-full" />
        <Skeleton className="h-40 w-full" />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="p-6 text-center">
        <h3 className="font-semibold text-ink-900">Shop unavailable</h3>
        <p className="text-sm text-ink-500 mt-1">
          We couldn&apos;t load this shop. Please try again later.
        </p>
      </div>
    );
  }

  return (
    <div className="p-5">
      <div className="flex flex-col items-center text-center">
        <Avatar
          src={data?.avatar?.url}
          name={data?.name}
          size={112}
          className="text-2xl"
        />
        <h3 className="mt-3 text-lg font-semibold text-ink-900">
          {data?.name || "Shop"}
        </h3>

        {/* The badge reports the shop's real review state — it is never
            implied by the shop merely existing. */}
        <span
          className={`mt-2 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ring-inset ${verification.badgeClass}`}
          title={verification.description}
        >
          <span className={`h-1.5 w-1.5 rounded-full ${verification.dotClass}`} />
          {verification.label}
        </span>
        {data?.description && (
          <p className="mt-1.5 text-sm text-ink-500 leading-relaxed">
            {data.description}
          </p>
        )}
      </div>

      <dl className="mt-6">
        <Stat label="Address" value={data?.address || "—"} />
        <Stat label="Phone number" value={data?.phoneNumber || "—"} />
        <Stat label="Total products" value={productList.length} />
        <Stat
          label="Shop rating"
          value={
            reviews.length
              ? `${avgRating.toFixed(1)} / 5 (${reviews.length})`
              : "No ratings yet"
          }
        />
        <Stat label="Joined on" value={formatDate(data?.createdAt)} />
        <Stat
          label="Refurbisher status"
          value={
            data?.verifiedAt
              ? `${verification.short} · ${formatDate(data.verifiedAt)}`
              : verification.short
          }
        />
      </dl>

      {isOwner && (
        <div className="mt-6 space-y-2.5">
          <Button to="/settings" fullWidth>
            Edit shop
          </Button>
          <Button
            variant="secondary"
            fullWidth
            onClick={logoutHandler}
            loading={loggingOut}
          >
            Log out
          </Button>
        </div>
      )}
    </div>
  );
};

export default ShopInfo;
